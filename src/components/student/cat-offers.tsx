import { Check } from "lucide-react";
import { PortalBuy } from "@/components/student/portal-buy";
import { db } from "@/lib/db";
import { getProduct } from "@/lib/catalog";
import { BUNDLE_COUNT, CAT_ADDON_SLUG, CAT_BUNDLE_SLUG, CAT_SERIES_TOTAL, CAT_XAT_BUNDLE_SLUG, CAT_XAT_COUNT, SNAP_ADDON_FIVE_SLUG, SNAP_ADDON_TEN_SLUG, SNAP_SERIES_COUNT, SNAP_XAT_BUNDLE_SLUG, SNAP_XAT_COUNT, TRIPLE_COUNT, TRIPLE_SLUG, XAT_ADDON_SLUG, XAT_PACK_SLUG, XAT_SERIES_TOTAL } from "@/lib/cat";
import { formatPaise } from "@/lib/money";
import { priceView, type CatalogProduct } from "@/lib/pricing";
import { paymentsConfigured } from "@/server/razorpay";
import { catOfferSlugs, holdingsFor, seriesLive, snapAddonSlugs, xatOfferSlugs } from "@/server/snap-offers";

type Me = { id: string; name: string | null; email: string; phone: string | null };

const BULLETS: Record<string, string[]> = {
  "cat-mocks-10": [`${CAT_SERIES_TOTAL} full-length CAT mocks: 68 questions, 120 minutes`, "Three timed sections of 40 minutes, VARC, DILR and QA, with MCQ and type-in answers", "Instant analysis, worked solutions and a PDF for each"],
  [CAT_BUNDLE_SLUG]: [`${SNAP_SERIES_COUNT} SNAP mocks and ${CAT_SERIES_TOTAL} CAT mocks: ${BUNDLE_COUNT} in all`, "Same real exam screens, full analysis and a PDF for each", "Save over buying them one by one"],
  [TRIPLE_SLUG]: [`SNAP ${SNAP_SERIES_COUNT}, CAT ${CAT_SERIES_TOTAL} and XAT ${XAT_SERIES_TOTAL}: ${TRIPLE_COUNT} mocks in all`, "Every exam on the real exam screen, with the real marking", "Full analysis, solutions and a PDF for each"],
  [XAT_PACK_SLUG]: [`${XAT_SERIES_TOTAL} full-length XAT mocks: 95 questions, 3 hours`, "Verbal & Logical Reasoning, Decision Making and Quantitative Aptitude & DI, then General Knowledge", "Instant analysis, worked solutions and a PDF for each"],
  [SNAP_XAT_BUNDLE_SLUG]: [`${SNAP_SERIES_COUNT} SNAP mocks and ${XAT_SERIES_TOTAL} XAT mocks: ${SNAP_XAT_COUNT} in all`, "Same real exam screens, full analysis and a PDF for each", "Save over buying them one by one"],
  [CAT_XAT_BUNDLE_SLUG]: [`${CAT_SERIES_TOTAL} CAT mocks and ${XAT_SERIES_TOTAL} XAT mocks: ${CAT_XAT_COUNT} in all`, "Same real exam screens, full analysis and a PDF for each", "Save over buying them one by one"],
  [XAT_ADDON_SLUG]: [`The ${XAT_SERIES_TOTAL} XAT mocks at your returning-student price`, "95 questions, 3 hours, Decision Making included, General Knowledge optional", "Instant analysis, worked solutions and a PDF for each"],
  [CAT_ADDON_SLUG]: [`The ${CAT_SERIES_TOTAL} CAT mocks at your returning-student price`, "68 questions, 120 minutes, three timed sections with MCQ and type-in answers", "Instant analysis, worked solutions and a PDF for each"],
  [SNAP_ADDON_TEN_SLUG]: ["10 SNAP mocks at your returning-student price", "60 questions, 60 minutes on the real SNAP screen", "Instant analysis, worked solutions and a PDF for each"],
  [SNAP_ADDON_FIVE_SLUG]: ["5 SNAP mocks at your returning-student price", "Use them on any live SNAP mock, in any order", "You can add 5 more later to make 10"],
};
const COUNT: Record<string, number> = { "cat-mocks-10": CAT_SERIES_TOTAL, [CAT_BUNDLE_SLUG]: BUNDLE_COUNT, [TRIPLE_SLUG]: TRIPLE_COUNT, [CAT_ADDON_SLUG]: CAT_SERIES_TOTAL, [XAT_PACK_SLUG]: XAT_SERIES_TOTAL, [SNAP_XAT_BUNDLE_SLUG]: SNAP_XAT_COUNT, [CAT_XAT_BUNDLE_SLUG]: CAT_XAT_COUNT, [XAT_ADDON_SLUG]: XAT_SERIES_TOTAL, [SNAP_ADDON_TEN_SLUG]: 10, [SNAP_ADDON_FIVE_SLUG]: 5 };

async function Offers({ user, slugs, eyebrow, title, lead, liveExam }: { user: Me; slugs: string[]; eyebrow: string; title: string; lead?: string; liveExam: "SNAP" | "CAT" | "XAT" }) {
  const products = (await Promise.all(slugs.map((s) => getProduct(s)))).filter((p): p is CatalogProduct => Boolean(p));
  if (products.length === 0) return null;
  const live = await seriesLive(db, liveExam);
  const total = liveExam === "XAT" ? XAT_SERIES_TOTAL : liveExam === "CAT" ? CAT_SERIES_TOTAL : SNAP_SERIES_COUNT;
  const me = { name: user.name?.replace(/\s*\(demo\)/, "") ?? "", email: user.email, phone: user.phone ?? "" };
  const canPay = paymentsConfigured();
  const card = (p: CatalogProduct) => {
    const v = priceView(p);
    const returning = p.slug === CAT_ADDON_SLUG || p.slug === SNAP_ADDON_TEN_SLUG || p.slug === SNAP_ADDON_FIVE_SLUG || p.slug === XAT_ADDON_SLUG;
    return (
      <div key={p.slug} className="flex flex-col gap-2.5 rounded-xl bg-white/[0.07] p-4 ring-1 ring-white/10">
        <div className="flex items-start justify-between gap-2"><p className="text-[13.5px] font-semibold leading-[1.3]">{p.name}</p><span className="flex-none rounded-full bg-brand px-2 py-1 text-[10px] font-semibold leading-none text-white">{returning ? "Your price" : p.slug === TRIPLE_SLUG || p.slug === CAT_BUNDLE_SLUG || p.slug === SNAP_XAT_BUNDLE_SLUG || p.slug === CAT_XAT_BUNDLE_SLUG ? "Best value" : p.slug === XAT_PACK_SLUG ? "XAT" : "CAT"}</span></div>
        <p className="tnum font-display text-[28px] font-bold leading-none">{formatPaise(v.payablePaise)}{p.mrpPaise ? <span className="ml-2 text-[14px] font-medium text-dark-muted line-through">{formatPaise(p.mrpPaise)}</span> : null}</p>
        <p className="-mt-1 text-[11.5px] font-medium text-gold">{formatPaise(Math.round(v.payablePaise / (COUNT[p.slug] ?? 10)))} a mock</p>
        <ul className="flex flex-col gap-1.5">{(BULLETS[p.slug] ?? []).map((b) => <li key={b} className="flex items-start gap-2 text-[12px] leading-[1.5] text-dark-soft"><Check className="mt-0.5 size-3.5 flex-none text-gold" aria-hidden />{b}</li>)}</ul>
        {live < total && <p className="text-[11px] leading-[1.5] text-dark-muted">{live} of {total} {liveExam} mocks are live today. The rest are being added, and your credits cover them as they open.</p>}
        <div className="mt-auto pt-1">{canPay ? <PortalBuy slug={p.slug} me={me} label={`Buy for ${formatPaise(v.payablePaise)}`} variant="onDark" /> : <p className="text-[11.5px] text-dark-muted">Payments open soon.</p>}</div>
      </div>
    );
  };
  return (
    <section aria-label={title} className="overflow-hidden rounded-2xl bg-night p-5 text-surface shadow-lift ring-1 ring-white/5">
      <p className="type-eyebrow text-gold">{eyebrow}</p>
      <h2 className="mt-1.5 font-display text-[20px] font-bold leading-[1.2]">{title}</h2>
      {lead && <p className="mt-1.5 max-w-[60ch] text-[12.5px] leading-[1.6] text-dark-soft">{lead}</p>}
      <div className="mt-4 grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(250px, 100%), 1fr))" }}>{products.map(card)}</div>
    </section>
  );
}

/**
 * The CAT products for this student, by what they hold: someone with neither exam sees the full-price 10-pack and the bundle, a SNAP student
 * sees the returning-student price for the CAT mocks, and someone who already has CAT sees nothing here.
 */
export async function CatOffers({ user, title = "Take the CAT mocks", lead }: { user: Me; title?: string; lead?: string }) {
  const h = await holdingsFor(db, user.id);
  const slugs = catOfferSlugs(h);
  return <Offers user={user} slugs={slugs} eyebrow={h.snap || h.xat ? "Add the CAT mocks" : "CAT 2026 mocks"} title={h.snap || h.xat ? "Sitting CAT too? Add the CAT mocks at your price" : title} lead={lead} liveExam="CAT" />;
}

/**
 * The XAT products for this student, by what they hold: someone with no exam yet sees the pack, its bundles and the triple, someone who holds SNAP and/or CAT
 * sees the returning-student price, and someone who already has XAT sees nothing here.
 */
export async function XatOffers({ user, title = "Take the XAT mocks", lead }: { user: Me; title?: string; lead?: string }) {
  const h = await holdingsFor(db, user.id);
  const slugs = xatOfferSlugs(h);
  const returning = h.snap || h.cat;
  return <Offers user={user} slugs={slugs} eyebrow={returning ? "Add the XAT mocks" : "XAT 2027 mocks"} title={returning ? "Sitting XAT too? Add the XAT mocks at your price" : title} lead={lead} liveExam="XAT" />;
}

/** The SNAP mocks for someone who holds CAT but not SNAP, at the returning-student prices. Nothing for anyone else. */
export async function SnapAddonOffers({ user }: { user: Me }) {
  const h = await holdingsFor(db, user.id);
  return <Offers user={user} slugs={snapAddonSlugs(h)} eyebrow="Add the SNAP mocks" title="Sitting SNAP too? Add the SNAP mocks at your price" lead="You already have mocks for another exam. Add 10 SNAP mocks, or start with 5, at a returning-student price." liveExam="SNAP" />;
}
