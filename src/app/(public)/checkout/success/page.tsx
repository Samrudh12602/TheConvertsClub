import { AuthShell } from "@/components/fx/auth-shell";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ButtonAnchor, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Confetti } from "@/components/ui/confetti";
import { AutoRefresh } from "@/components/site/auto-refresh";
import { PixelPurchase } from "@/components/site/pixel-events";
import { db } from "@/lib/db";
import { roleHome } from "@/lib/roles";
import { describeCredit } from "@/lib/pricing";
import { formatPaise } from "@/lib/money";
import { createReceiptLink } from "@/server/receipt-access";
import { currentUser } from "@/server/session";

export const metadata: Metadata = { title: "Payment", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const mask = (e: string) => e.replace(/^(.{2}).*(@.*)$/, "$1•••$2");

/** Reads the real order. Shows "confirming" until the payment is captured (browser callback or webhook, whichever lands first). */
export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order: orderId } = await searchParams;
  if (!orderId) redirect("/packages");
  const [order, user] = await Promise.all([
    db.order.findUnique({ where: { id: orderId }, include: { product: { include: { credits: true } } } }),
    currentUser(),
  ]);
  if (!order) redirect("/packages");
  // If the buyer was already signed in, fulfilment attached the order to that same account — no
  // separate "set up your account" email or login step applies to them.
  const alreadyTheirs = user?.id === order.userId;

  if (order.status !== "PAID") {
    const failed = order.status === "FAILED";
    return (
      <AuthShell max="max-w-[640px]">
        <Card className="rounded-[14px] p-8 text-center">
          <h1 className="font-display text-2xl font-bold leading-[1.25] text-ink">{failed ? "That payment didn't go through" : "Confirming your payment…"}</h1>
          <p className="mt-2.5 text-pretty text-sm leading-[1.7] text-ink-muted">
            {failed ? "You haven't been charged. You can try again." : "This usually takes a few seconds. This page updates on its own. If you were charged and nothing changes in a couple of minutes, email us with your order number."}
          </p>
          <p className="mt-3 text-xs text-ink-faint">Order {order.id}</p>
          {failed ? <ButtonLink href={`/checkout?product=${order.product.slug}`} size="lg" className="mt-5 rounded-[9px]">Try again</ButtonLink> : <AutoRefresh />}
        </Card>
      </AuthShell>
    );
  }

  const receiptHref = await createReceiptLink(order.id);

  return (
    <AuthShell max="max-w-[640px]">
      <Confetti />
      <PixelPurchase orderId={order.id} name={order.product.name} valueRupees={order.amountPaise / 100} />
      <Card className="relative rounded-[14px] p-8 text-center shadow-lift">
        <div aria-hidden className="relative mx-auto flex size-16 items-center justify-center">
          <span className="absolute inset-0 animate-ring rounded-full bg-teal/25" />
          <span className="relative flex size-16 animate-pop items-center justify-center rounded-full bg-teal text-white shadow-glow">
            <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} strokeDasharray={1} className="animate-draw" /></svg>
          </span>
        </div>
        <h1 className="mt-[18px] font-display text-2xl font-bold leading-[1.25] text-ink">You&apos;re in</h1>
        <p className="mt-2.5 text-pretty text-sm leading-[1.7] text-ink-muted">
          {alreadyTheirs
            ? `Payment of ${formatPaise(order.amountPaise)} confirmed. Your credits are ready.`
            : `Payment of ${formatPaise(order.amountPaise)} confirmed. We've emailed ${mask(order.guestEmail)} a link to set up your account — the credits are already waiting.`}
        </p>
        <div className="mt-5 rounded-[10px] border border-line-soft bg-surface p-4 text-left">
          <h2 className="type-label text-ink-faint">Credits added</h2>
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {order.product.credits.map((c) => (
              <li key={c.kind} className="rounded-md bg-line-soft px-2.5 py-[7px] text-xs font-semibold leading-none text-ink-2">{describeCredit({ kind: c.kind, quantity: c.quantity }, "short")}</li>
            ))}
          </ul>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {alreadyTheirs ? (
            <ButtonLink href={roleHome(user!.role)} size="lg" className="rounded-[9px] px-[22px]">Go to dashboard</ButtonLink>
          ) : (
            <ButtonLink href="/login" size="lg" className="rounded-[9px] px-[22px]">Log in</ButtonLink>
          )}
          <ButtonAnchor href={receiptHref} download variant="secondary" size="lg" className="rounded-[9px] px-[22px]">Download receipt (PDF)</ButtonAnchor>
        </div>
        {!alreadyTheirs && <p className="mt-4 text-xs text-ink-faint">Didn&apos;t get the email? Check spam, then use “Email me a login link” on the login page with the same address.</p>}
      </Card>
    </AuthShell>
  );
}
