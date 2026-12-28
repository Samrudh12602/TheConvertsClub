import { hasMentorship } from "@/lib/interview-prep";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { ADDITIONAL_PI_NOT_ELIGIBLE, ADDITIONAL_PI_SLUG, canBuyAdditionalPi } from "@/server/eligibility";
import { PANEL_UPGRADE_SLUG, convertPiToPanel, panelUpgradeStatus } from "@/server/panel-upgrade";
import { CAT_ADDON_SLUG, CAT_BUNDLE_SLUG, CAT_TEN_SLUG, CAT_XAT_BUNDLE_SLUG, SNAP_ADDON_FIVE_SLUG, SNAP_ADDON_TEN_SLUG, SNAP_XAT_BUNDLE_SLUG, TRIPLE_SLUG, XAT_ADDON_SLUG, XAT_PACK_SLUG } from "@/lib/cat";
import { SNAP_UPGRADE_SLUG, catAddonEligible, holdingsFor, snapAddonEligible, snapStanding, upgradeStatus, xatAddonEligible } from "@/server/snap-offers";
import { getProduct } from "@/lib/catalog";
import { checkCoupon, describeCredit, priceView } from "@/lib/pricing";
import { formatPaise } from "@/lib/money";
import { getPolicy } from "@/lib/settings-db";
import { guestDetailsSchema, normalizeIndianPhone } from "@/lib/validation/forms";
import { grantCredit, lockUser, getBalances, adjustCredit } from "@/server/credits";
import { paymentsConfigured, rzp } from "@/server/razorpay";
import { createLoginLink } from "@/server/magic-link";
import { adminInbox, sendEmail } from "@/server/email";
import { notify } from "@/server/notify";
import { isMockSlug } from "@/server/student-kind";
import { alertOwner, who } from "@/server/owner-alerts";
import { audit } from "@/server/audit";
import { hasAcceptedCurrent } from "@/server/legal-acceptance";
import { LEGAL_VERSION, REQUIRED_DOCS } from "@/lib/legal";
import { loadReceiptData } from "@/server/receipt";
import { renderReceiptPdf } from "@/server/receipt-pdf";
import type { CreditKind } from "@/generated/prisma/client";

import { isSellable } from "@/server/site-mode";
import { isGuidanceSlug } from "@/lib/guidance";
const PANEL_PI_SLUG = "panel-pi";

export class CheckoutError extends Error {}

/** Price for an order, always computed here from the database. The browser never supplies an amount. */
export async function quote(slug: string, couponCode?: string | null, now = new Date(), opts: { earlyBirdOpen?: boolean } = {}) {
  let product = await getProduct(slug);
  if (!product) throw new CheckoutError("That product isn't available.");
  // The caller can force the early-bird seat on or off (used inside the locked order creation, where the seat count is decided).
  if (product.earlyBird && opts.earlyBirdOpen !== undefined) product = { ...product, earlyBird: { ...product.earlyBird, seatsLeft: opts.earlyBirdOpen ? Math.max(1, product.earlyBird.seatsLeft) : 0 } };
  const v = priceView(product);
  const earlyBird = Boolean(product.earlyBird && product.earlyBird.seatsLeft > 0 && v.payablePaise === product.earlyBird.pricePaise && v.strikePaise !== null);
  let discountPaise = 0;
  let couponId: string | null = null;
  let couponMessage: string | null = null;
  if (couponCode?.trim()) {
    const c = await db.coupon.findUnique({ where: { code: couponCode.trim().toUpperCase() } });
    // Sessions with Samrudh are the owner's own time, so mentors' referral codes don't discount them (a general code still can).
    const r = c?.mentorId && product.withAdmin ? { ok: false as const, reason: "Mentor codes don't apply to one-to-one sessions." } : checkCoupon(c, v.payablePaise, now, product.mentorPricePaise);
    if (r.ok) {
      discountPaise = r.discountPaise;
      couponId = c!.id;
      couponMessage = `Code applied · ${formatPaise(discountPaise)} off`;
    } else couponMessage = r.reason;
  }
  return { product, view: v, earlyBird, couponId, couponDiscountPaise: discountPaise, couponMessage, totalPaise: v.payablePaise - discountPaise };
}

export interface CheckoutStart {
  orderId: string;
  razorpayOrderId: string;
  amountPaise: number;
  keyId: string;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
}

/** Guest (or signed-in) checkout: creates our Order row and the Razorpay order. */
export async function startCheckout(input: { slug: string; name: string; email: string; phone: string; coupon?: string | null; userId?: string | null; acceptTerms?: boolean; ip?: string | null }): Promise<CheckoutStart> {
  if (!paymentsConfigured()) throw new CheckoutError("Payments aren't enabled yet.");
  // Who is this purchase for? A signed-in STUDENT buys for their own account, and their email is fixed to it
  // (typing someone else's email can't redirect the receipt or credits). An admin or mentor who happens to be
  // signed in is NOT buying for themselves: the purchase belongs to whichever student the details name.
  const signedIn = input.userId ? await db.user.findUnique({ where: { id: input.userId }, select: { id: true, role: true, isDemo: true, email: true, name: true } }) : null;
  const buyer = signedIn?.role === "STUDENT" ? signedIn : null;
  const parsed = guestDetailsSchema.safeParse({ name: buyer?.name?.trim() || input.name, email: buyer ? buyer.email : input.email, phone: input.phone });
  if (!parsed.success) throw new CheckoutError(parsed.error.issues[0]?.message ?? "Check your details.");
  // No purchase without agreement: either ticked now, or a signed-in student who has already accepted the current terms.
  if (!input.acceptTerms) {
    if (!buyer || !(await hasAcceptedCurrent(buyer))) throw new CheckoutError("Please accept the Terms of Use, Privacy Policy and Refund Policy to continue.");
  }
  let q = await quote(input.slug, input.coupon);
  // While GDPI prep is "coming soon" only the SNAP mock products can be bought.
  if (!(await isSellable(q.product.slug))) throw new CheckoutError("This isn't open yet: it's coming soon. The XAT mocks are available now.");
  if (q.product.enrolledOnly) {
    // Additional PI: only for enrolled students, bought from inside the portal.
    if (!buyer || !(await db.enrollment.count({ where: { userId: buyer.id, status: "ACTIVE" } }))) throw new CheckoutError("This is only for enrolled students. Log in to buy it.");
  }
  // Additional PI is only for students who came in through a single Mock PI, Call Convert or Call Convert Plus.
  if (q.product.slug === ADDITIONAL_PI_SLUG && !(await canBuyAdditionalPi(db, buyer!.id))) throw new CheckoutError(ADDITIONAL_PI_NOT_ELIGIBLE);
  // The Rs 199 Panel PI upgrade: only for Call Convert Plus students, at most twice, and only while they still hold an unused PI.
  if (q.product.slug === PANEL_UPGRADE_SLUG) {
    const st = await panelUpgradeStatus(db, buyer!.id);
    if (!st.eligible) throw new CheckoutError(st.reason ?? "You can't upgrade right now.");
  }
  // The +5 upgrade to 10 mocks: only for a student who holds the 5-pack and hasn't already gone to 10.
  if (q.product.slug === SNAP_UPGRADE_SLUG) {
    const st = upgradeStatus(await snapStanding(db, buyer!.id));
    if (!st.eligible) throw new CheckoutError(st.reason ?? "You can't upgrade right now.");
  }
  // Mock products are sold by what the buyer already holds: the returning-student add-ons only to an exam they lack (and only if they hold another), and nobody is sold an exam they already have.
  const MOCK_SLUGS = [CAT_ADDON_SLUG, SNAP_ADDON_TEN_SLUG, SNAP_ADDON_FIVE_SLUG, XAT_ADDON_SLUG, CAT_TEN_SLUG, XAT_PACK_SLUG, CAT_BUNDLE_SLUG, SNAP_XAT_BUNDLE_SLUG, CAT_XAT_BUNDLE_SLUG, TRIPLE_SLUG];
  if (buyer && MOCK_SLUGS.includes(q.product.slug)) {
    const h = await holdingsFor(db, buyer.id);
    const slug = q.product.slug;
    if (slug === CAT_ADDON_SLUG && !catAddonEligible(h)) throw new CheckoutError(h.cat ? "You already have the CAT mocks." : "This price is for students who already have SNAP or XAT mocks. The CAT mocks are on the CAT page.");
    if ((slug === SNAP_ADDON_TEN_SLUG || slug === SNAP_ADDON_FIVE_SLUG) && !snapAddonEligible(h)) throw new CheckoutError(h.snap ? "You already have SNAP mocks. Your options are on the Mocks page." : "This price is for students who already have CAT or XAT mocks.");
    if (slug === XAT_ADDON_SLUG && !xatAddonEligible(h)) throw new CheckoutError(h.xat ? "You already have the XAT mocks." : "This price is for students who already have SNAP or CAT mocks. The XAT mocks are on the XAT page.");
    if (slug === CAT_TEN_SLUG && h.cat) throw new CheckoutError("You already have the CAT mocks.");
    if (slug === XAT_PACK_SLUG && h.xat) throw new CheckoutError("You already have the XAT mocks.");
    // A bundle is for someone starting from nothing in the exams it covers: anyone holding one of them gets the returning-student price for the others instead.
    const covers: Record<string, ("snap" | "cat" | "xat")[]> = { [CAT_BUNDLE_SLUG]: ["snap", "cat"], [SNAP_XAT_BUNDLE_SLUG]: ["snap", "xat"], [CAT_XAT_BUNDLE_SLUG]: ["cat", "xat"], [TRIPLE_SLUG]: ["snap", "cat", "xat"] };
    const inside = covers[slug];
    if (inside && inside.some((e) => h[e])) throw new CheckoutError(inside.every((e) => h[e]) ? "You already have all of these mocks." : "You already have some of these mocks. The others are on your Mocks page at a returning-student price.");
  }
  const email = parsed.data.email.toLowerCase();
  // Trial offers (Rs 10 / Rs 50) are a first taste: one per person, per trial, counted by email and by phone.
  if (q.product.slug.startsWith("trial-") || q.product.slug === "snap-test-mock") {
    const phoneDigits = normalizeIndianPhone(parsed.data.phone);
    const used = await db.order.count({ where: { product: { slug: q.product.slug }, status: { in: ["PAID", "PARTIALLY_REFUNDED", "REFUNDED"] }, OR: [{ guestEmail: { equals: email, mode: "insensitive" } }, ...(phoneDigits ? [{ guestPhone: { endsWith: phoneDigits.slice(-10) } }] : [])] } });
    if (used > 0) {
      await audit({ actorId: buyer?.id ?? null, action: "checkout.trial_blocked", entity: "Product", entityId: email, after: { slug: q.product.slug }, ip: input.ip ?? null });
      throw new CheckoutError(q.product.slug === "snap-test-mock" ? "You've already bought the SNAP test mock. The 5-mock and 10-mock packs are open to you." : "You've already used this trial. Pick one of the full sessions instead.");
    }
  }
  if (q.couponId) {
    // A mentor can't use their own referral code (the Terms say so; this is where it is enforced).
    const owner = await db.coupon.findUnique({ where: { id: q.couponId }, select: { mentor: { select: { userId: true, user: { select: { email: true } } } } } });
    if (owner?.mentor && (owner.mentor.userId === buyer?.id || owner.mentor.user.email.toLowerCase() === email)) throw new CheckoutError("You can't use your own referral code.");
  }
  const phone = normalizeIndianPhone(parsed.data.phone)!;
  const row = await db.product.findUnique({ where: { slug: q.product.slug }, select: { id: true } });
  // The early-bird seat is decided under a lock, so two people paying at the same moment can't both get the last seat.
  // A student gets the early-bird price once per product, and only while seats remain.
  const order = await db.$transaction(async (tx) => {
    if (q.product.earlyBird) {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${"earlybird:" + q.product.slug}))`;
      const taken = await tx.$queryRaw<{ n: number }[]>`
        SELECT COUNT(DISTINCT lower("guestEmail"))::int AS n FROM "Order"
        WHERE "productId" = ${row!.id} AND "earlyBird" = true AND lower("guestEmail") <> ${email}
          AND (status IN ('PAID','PARTIALLY_REFUNDED') OR (status = 'CREATED' AND "createdAt" > now() - interval '30 minutes'))`;
      const already = await tx.order.count({ where: { productId: row!.id, earlyBird: true, status: { in: ["PAID", "PARTIALLY_REFUNDED"] }, guestEmail: { equals: email, mode: "insensitive" } } });
      const open = already === 0 && (taken[0]?.n ?? 0) < q.product.earlyBird.limit;
      if (open !== q.earlyBird) q = await quote(input.slug, input.coupon, undefined, { earlyBirdOpen: open });
    }
    return tx.order.create({
      data: { productId: row!.id, userId: buyer?.id ?? null, couponId: q.couponId, listPricePaise: q.view.strikePaise ?? q.view.payablePaise, discountPaise: (q.view.strikePaise ? q.view.strikePaise - q.view.payablePaise : 0) + q.couponDiscountPaise, amountPaise: q.totalPaise, earlyBird: q.earlyBird, guestName: parsed.data.name.trim(), guestEmail: email, guestPhone: phone, termsVersion: LEGAL_VERSION, termsAcceptedAt: new Date(), termsIp: input.ip ?? null },
    });
  });
  const rz = await rzp().orders.create({ amount: q.totalPaise, currency: "INR", receipt: order.id.slice(0, 40), notes: { orderId: order.id, product: q.product.slug } });
  await db.order.update({ where: { id: order.id }, data: { razorpayOrderId: rz.id } });
  return {
    orderId: order.id, razorpayOrderId: rz.id, amountPaise: q.totalPaise, keyId: process.env.RAZORPAY_KEY_ID!,
    name: "The Converts Club", description: q.product.name, prefill: { name: parsed.data.name.trim(), email, contact: `+91${phone}` },
  };
}

export interface PaymentFacts {
  id: string;
  amountPaise: number;
  status: string;
  feePaise?: number | null;
  taxPaise?: number | null;
  method?: string | null;
  raw?: Prisma.InputJsonValue;
}

/**
 * Turn a captured payment into an enrollment plus credits, exactly once. Safe to call from the verify endpoint
 * AND the webhook, in any order, any number of times: the Order row is locked, and a second call sees PAID and returns.
 */
export async function fulfilOrder(razorpayOrderId: string, pay: PaymentFacts) {
  const result = await db.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "Order" WHERE "razorpayOrderId" = ${razorpayOrderId} FOR UPDATE`;
    if (!rows.length) return { kind: "unknown" as const };
    const order = await tx.order.findUniqueOrThrow({ where: { id: rows[0].id }, include: { product: { include: { credits: true } } } });
    if (order.status === "PAID" || order.status === "REFUNDED" || order.status === "PARTIALLY_REFUNDED") return { kind: "already" as const, orderId: order.id };
    if (pay.amountPaise !== order.amountPaise) {
      await tx.order.update({ where: { id: order.id }, data: { status: "FAILED" } });
      throw new CheckoutError(`Amount mismatch on order ${order.id}: paid ${pay.amountPaise}, expected ${order.amountPaise}`);
    }
    // Attach to the existing account for this email, or create a student account.
    let user = order.userId ? await tx.user.findUnique({ where: { id: order.userId } }) : await tx.user.findUnique({ where: { email: order.guestEmail } });
    const created = !user;
    if (!user) user = await tx.user.create({ data: { email: order.guestEmail, name: order.guestName, phone: order.guestPhone, role: "STUDENT" } });
    else if (!user.phone) await tx.user.update({ where: { id: user.id }, data: { phone: order.guestPhone } });
    // The buyer agreed at checkout; carry that proof onto their account so they aren't asked again.
    if (order.termsVersion && user.role === "STUDENT") {
      await tx.legalAcceptance.createMany({
        data: REQUIRED_DOCS.STUDENT.map((document) => ({ userId: user!.id, document, version: order.termsVersion!, source: "checkout", ip: order.termsIp, acceptedAt: order.termsAcceptedAt ?? new Date() })),
        skipDuplicates: true,
      });
    }
    await lockUser(tx, user.id);
    await tx.payment.upsert({
      where: { razorpayPaymentId: pay.id },
      update: {},
      create: { orderId: order.id, razorpayPaymentId: pay.id, status: "CAPTURED", amountPaise: pay.amountPaise, feePaise: pay.feePaise ?? null, taxPaise: pay.taxPaise ?? null, method: pay.method ?? null, capturedAt: new Date(), raw: pay.raw },
    });
    await tx.order.update({ where: { id: order.id }, data: { status: "PAID", userId: user.id } });
    const enrollment = await tx.enrollment.create({ data: { userId: user.id, productId: order.productId, orderId: order.id } });
    for (const c of order.product.credits) await grantCredit(tx, { userId: user.id, kind: c.kind, quantity: c.quantity, enrollmentId: enrollment.id, reason: `Purchase: ${order.product.name}` });
    // The upgrade swaps a PI for a Panel PI. If the PI was used up between paying and now, nothing is swapped and the owner is told to refund.
    const upgradeFailed = order.product.slug === PANEL_UPGRADE_SLUG ? !(await convertPiToPanel(tx, user.id, enrollment.id)) : false;
    if (order.couponId) await tx.coupon.update({ where: { id: order.couponId }, data: { usedCount: { increment: 1 } } });
    await tx.studentProfile.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id } });
    return { kind: "fulfilled" as const, orderId: order.id, user, created, product: order.product, amountPaise: order.amountPaise, upgradeFailed, guestPhone: order.guestPhone };
  });

  if (result.kind === "fulfilled") {
    // Best-effort side effects after the money and credits are safely committed.
    try {
      const snap = isMockSlug(result.product.slug);
      const guidance = isGuidanceSlug(result.product.slug);
      const link = await createLoginLink(result.user.email, snap ? "/student/mocks" : guidance ? "/student/guidance" : "/student/onboarding");
      const receipt = await loadReceiptData(result.orderId);
      const attachments = receipt ? [{ filename: `receipt-${result.orderId}.pdf`, content: await renderReceiptPdf(receipt), contentType: "application/pdf" }] : undefined;
      await sendEmail({
        template: snap ? "welcome_snap" : guidance ? "welcome_guidance" : "welcome", to: result.user.email, url: link, vars: { package: result.product.name, phone: result.guestPhone || result.user.phone || "the number you gave us" },
        details: [{ k: "Package", v: result.product.name }, { k: "Paid", v: formatPaise(result.amountPaise) }, { k: "Credits", v: result.product.slug === PANEL_UPGRADE_SLUG ? (result.upgradeFailed ? "Nothing changed yet. We'll sort it out" : "1 mock PI is now a Panel PI") : result.product.credits.map((c) => describeCredit(c, "short")).join(" · ") }],
        attachments,
      });
      await notify(result.user.id, { title: `Payment confirmed: ${result.product.name}`, href: "/student" });
      await alertOwner({
        title: `New payment ${formatPaise(result.amountPaise)}: ${result.product.name}`, body: `${who({ name: result.user.name, email: result.user.email, phone: result.guestPhone || result.user.phone })} just paid.${result.created ? " They are a new student." : ""}`,
        details: [{ k: "Product", v: result.product.name }, { k: "Paid", v: formatPaise(result.amountPaise) }, { k: "Student", v: who({ name: result.user.name, email: result.user.email, phone: result.guestPhone || result.user.phone }) }, ...(hasMentorship(result.product.includes) ? [{ k: "Mentorship", v: `This pack promises WhatsApp and chat mentorship. Message them to start: ${result.guestPhone || result.user.phone || "no number given, use chat"}` }] : [])],
        href: `/admin/students/${result.user.id}`, isDemo: result.user.isDemo,
      });
      if (result.product.withAdmin || result.product.slug === PANEL_PI_SLUG) await alertAdminDirectRequest(result);
      if (result.upgradeFailed) await alertAdminUnfulfilledUpgrade(result);
    } catch (e) { console.error("post-fulfil side effects failed", e); }
  }
  return result;
}

/** The student paid for the Panel PI upgrade but had no unused PI left to swap: tell the owner so they can refund. */
async function alertAdminUnfulfilledUpgrade(r: { orderId: string; user: { id: string; name: string | null; email: string; isDemo: boolean }; amountPaise: number }) {
  try {
    const inbox = adminInbox();
    if (inbox && !r.user.isDemo) await sendEmail({ template: "direct_request", to: inbox, replyTo: r.user.email, url: `/admin/students/${r.user.id}`, vars: { student: r.user.name ?? r.user.email, product: "Panel PI upgrade (NOT applied: no unused PI left, please refund)" }, details: [{ k: "Student", v: r.user.name ?? "—" }, { k: "Email", v: r.user.email }, { k: "Paid", v: formatPaise(r.amountPaise) }, { k: "Order", v: r.orderId }] });
    const admins = await db.user.findMany({ where: { role: "ADMIN", status: "ACTIVE", isDemo: r.user.isDemo }, select: { id: true } });
    await Promise.all(admins.map((a) => notify(a.id, { title: `Panel upgrade paid but not applied: ${r.user.name ?? r.user.email}`, body: "No unused PI was left to swap. Refund the order.", href: `/admin/students/${r.user.id}` })));
  } catch (e) { console.error("unfulfilled upgrade alert failed", e); }
}

/** A failed payment attempt only marks a still-unpaid order as failed. */
export async function markOrderFailed(razorpayOrderId: string) {
  const o = await db.order.findFirst({ where: { razorpayOrderId, status: "CREATED" }, select: { id: true, guestName: true, guestEmail: true, guestPhone: true, amountPaise: true, product: { select: { name: true } } } });
  await db.order.updateMany({ where: { razorpayOrderId, status: "CREATED" }, data: { status: "FAILED" } });
  if (o) await alertOwner({ title: `Payment failed ${formatPaise(o.amountPaise)}: ${o.product.name}`, body: `${who({ name: o.guestName, email: o.guestEmail, phone: o.guestPhone })} tried to pay and it did not go through. A quick message may win them back.`, href: "/admin/finance" });
}

/**
 * Someone paid for a session directly with the owner (PI or strategy call). Tell the owner, specifically, the moment it
 * happens, by email and in the app, with who and what, so nothing waits for them to notice a new order.
 */
async function alertAdminDirectRequest(r: { orderId: string; user: { id: string; name: string | null; email: string; phone: string | null; isDemo: boolean }; product: { name: string; slug: string }; amountPaise: number; guestPhone: string }) {
  try {
    const callNumber = r.guestPhone || r.user.phone;
    const inbox = adminInbox();
    const label = r.product.name;
    if (inbox && !r.user.isDemo) {
      await sendEmail({
        template: isGuidanceSlug(r.product.slug) ? "guidance_request" : "direct_request", to: inbox, replyTo: r.user.email, url: isGuidanceSlug(r.product.slug) ? "/admin/inbox" : `/admin/students/${r.user.id}`,
        vars: { student: r.user.name ?? r.user.email, product: label, phone: callNumber ?? "(no number given)" },
        details: [{ k: "Student", v: r.user.name ?? "—" }, { k: "Email", v: r.user.email }, { k: "Phone", v: callNumber ?? "—" }, { k: "Asked for", v: label }, { k: "Paid", v: formatPaise(r.amountPaise) }],
      });
    }
    const admins = await db.user.findMany({ where: { role: "ADMIN", status: "ACTIVE", isDemo: r.user.isDemo }, select: { id: true } });
    await Promise.all(admins.map((a) => notify(a.id, { title: isGuidanceSlug(r.product.slug) ? `Call ${r.user.name ?? "a student"}: ${label}` : `${r.user.name ?? "A student"} asked for: ${label}`, body: isGuidanceSlug(r.product.slug) ? `Phone ${callNumber ?? "(no number given)"}` : "They'll book a slot with you next.", href: isGuidanceSlug(r.product.slug) ? "/admin/inbox" : `/admin/students/${r.user.id}` }, { email: false }))); // the payment alert already reached the owner
  } catch (e) { console.error("direct request alert failed", e); }
}

/**
 * Brings an order in line with the refunds recorded against it: order status, and on a full refund the enrollment and the
 * credits the student hasn't used. Safe to run any number of times and from any source (admin refund, Razorpay webhook,
 * a refund made in the Razorpay dashboard).
 */
export async function applyRefundState(tx: Prisma.TransactionClient, orderId: string, actorId: string) {
  const order = await tx.order.findUnique({ where: { id: orderId }, include: { payments: { include: { refunds: true } }, enrollment: { include: { product: { include: { credits: true } } } } } });
  if (!order?.userId) return null;
  const payment = order.payments.find((p) => p.status === "CAPTURED");
  if (!payment) return null;
  const refunded = payment.refunds.reduce((n, r) => n + r.amountPaise, 0);
  if (refunded <= 0) return null;
  const full = refunded >= payment.amountPaise;
  await lockUser(tx, order.userId);
  await tx.order.update({ where: { id: order.id }, data: { status: full ? "REFUNDED" : "PARTIALLY_REFUNDED" } });
  if (full && order.enrollment && order.enrollment.status === "ACTIVE") {
    await tx.enrollment.update({ where: { id: order.enrollment.id }, data: { status: "REFUNDED" } });
    const bal = await getBalances(tx, order.userId);
    for (const c of order.enrollment.product.credits) {
      const kind = c.kind as CreditKind;
      const unused = Math.min(c.quantity, Math.max(0, bal[kind]?.available ?? 0));
      if (unused > 0) await adjustCredit(tx, { userId: order.userId, kind, delta: -unused, reason: `Refund of ${order.enrollment.product.name}`, createdById: actorId });
    }
  }
  return { full, refunded };
}

/** Entry point for the webhook. */
export const reconcileRefund = (orderId: string) => db.$transaction((tx) => applyRefundState(tx, orderId, "system"));

/** Admin refund. Reverses only credits the student has not used; everything is audited. */
export async function refundOrder(actor: { id: string; isDemo: boolean }, orderId: string, amountPaise: number | null, reason: string) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { payments: { include: { refunds: true } }, user: true, enrollment: { include: { product: { include: { credits: true } } } } } });
  if (!order || !order.userId) throw new CheckoutError("Order not found.");
  if (actor.isDemo && !order.user?.isDemo) throw new CheckoutError("Demo admins can only refund demo orders.");
  const payment = order.payments.find((p) => p.status === "CAPTURED");
  if (!payment) throw new CheckoutError("There's no captured payment on this order.");
  const already = payment.refunds.reduce((n, r) => n + r.amountPaise, 0);
  const amount = amountPaise ?? payment.amountPaise - already;
  if (amount < 100 || amount + already > payment.amountPaise) throw new CheckoutError("Refund amount is out of range.");

  let rzId: string;
  if (payment.razorpayPaymentId.startsWith("demo_")) rzId = `demo_refund_${Date.now()}`; // demo data never touches Razorpay
  else {
    const r = await rzp().payments.refund(payment.razorpayPaymentId, { amount, notes: { orderId, reason: reason.slice(0, 200) } });
    rzId = r.id;
  }
  const full = amount + already === payment.amountPaise;
  // Upsert, not create: Razorpay's webhook can record the same refund first, and that must not turn a refund that
  // already happened into an error here. applyRefundState is idempotent, so whichever runs second changes nothing.
  await db.$transaction(async (tx) => {
    await tx.refund.upsert({
      where: { razorpayRefundId: rzId },
      update: { reason, createdById: actor.id },
      create: { paymentId: payment.id, razorpayRefundId: rzId, amountPaise: amount, status: "processed", reason, createdById: actor.id },
    });
    await applyRefundState(tx, order.id, actor.id);
  });
  await audit({ actorId: actor.id, action: "order.refund", entity: "Order", entityId: order.id, after: { amountPaise: amount, reason, full } });
  await sendEmail({ template: "refund_processed", to: order.guestEmail, vars: { amount: formatPaise(amount) } });
  await alertOwner({ title: `Refund ${formatPaise(amount)}: ${order.guestName}`, body: `${full ? "Full" : "Partial"} refund sent. Reason: ${reason}`, href: `/admin/students/${order.userId}`, isDemo: Boolean(order.user?.isDemo) });
  return { amountPaise: amount, full };
}

export const policyForCheckout = getPolicy;
