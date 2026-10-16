import { Check } from "lucide-react";
import { PortalBuy } from "@/components/student/portal-buy";
import { db } from "@/lib/db";
import { getProduct } from "@/lib/catalog";
import { CAT_BUNDLE_SLUG, CAT_SERIES_TOTAL } from "@/lib/cat";
import { formatPaise } from "@/lib/money";
import { priceView, type CatalogProduct } from "@/lib/pricing";
import { paymentsConfigured } from "@/server/razorpay";
import { catOfferSlugs, catStanding, seriesLive, snapStanding } from "@/server/snap-offers";

/** The CAT range for a student who doesn't hold it yet: the 10 CAT mocks, and the SNAP + CAT bundle (unless they already own all 10 SNAP). */
export async function CatOffers({ user, title = "Take the CAT mocks" , lead }: { user: { id: string; name: string | null; email: string; phone: string | null }; title?: string; lead?: string }) {
  const [cat, snap, live] = await Promise.all([catStanding(db, user.id), snapStanding(db, user.id), seriesLive(db, "CAT")]);
  const products = (await Promise.all(catOfferSlugs(cat, snap).map((s) => getProduct(s)))).filter((p): p is CatalogProduct => Boolean(p));
  if (products.length === 0) return null;
  const me = { name: user.name?.replace(/\s*\(demo\)/, "") ?? "", email: user.email, phone: user.phone ?? "" };
  const canPay = paymentsConfigured();
  const card = (p: CatalogProduct) => {
    const v = priceView(p);
    const bundle = p.slug === CAT_BUNDLE_SLUG;
    const bullets = bundle
      ? ["10 SNAP mocks and 10 CAT mocks: 20 in all", "Same real exam screens, full analysis and a PDF for each", "Save over buying them one by one"]
      : ["10 full-length CAT mocks: 68 questions, 120 minutes", "Three timed sections of 40 minutes, VARC, DILR and QA, with MCQ and type-in answers", "Instant analysis, worked solutions and a PDF for each"];
    return (
      <div key={p.slug} className="flex flex-col gap-2.5 rounded-xl bg-white/[0.07] p-4 ring-1 ring-white/10">
        <div className="flex items-start justify-between gap-2"><p className="text-[13.5px] font-semibold leading-[1.3]">{p.name}</p><span className="flex-none rounded-full bg-brand px-2 py-1 text-[10px] font-semibold leading-none text-white">{bundle ? "Best value" : "CAT"}</span></div>
        <p className="tnum font-display text-[28px] font-bold leading-none">{formatPaise(v.payablePaise)}{p.mrpPaise ? <span className="ml-2 text-[14px] font-medium text-dark-muted line-through">{formatPaise(p.mrpPaise)}</span> : null}</p>
        <p className="-mt-1 text-[11.5px] font-medium text-gold">{formatPaise(Math.round(v.payablePaise / (bundle ? 20 : CAT_SERIES_TOTAL)))} a mock</p>
        <ul className="flex flex-col gap-1.5">{bullets.map((b) => <li key={b} className="flex items-start gap-2 text-[12px] leading-[1.5] text-dark-soft"><Check className="mt-0.5 size-3.5 flex-none text-gold" aria-hidden />{b}</li>)}</ul>
        {live < CAT_SERIES_TOTAL && <p className="text-[11px] leading-[1.5] text-dark-muted">{live} of {CAT_SERIES_TOTAL} CAT mocks are live today. The rest are being added, and your credits cover them as they open.</p>}
        <div className="mt-auto pt-1">{canPay ? <PortalBuy slug={p.slug} me={me} label={`Buy for ${formatPaise(v.payablePaise)}`} variant="onDark" /> : <p className="text-[11.5px] text-dark-muted">Payments open soon.</p>}</div>
      </div>
    );
  };
  return (
    <section aria-label={title} className="overflow-hidden rounded-2xl bg-night p-5 text-surface shadow-lift ring-1 ring-white/5">
      <p className="type-eyebrow text-gold">CAT 2026 mocks</p>
      <h2 className="mt-1.5 font-display text-[20px] font-bold leading-[1.2]">{title}</h2>
      {lead && <p className="mt-1.5 max-w-[60ch] text-[12.5px] leading-[1.6] text-dark-soft">{lead}</p>}
      <div className="mt-4 grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(250px, 100%), 1fr))" }}>{products.map(card)}</div>
    </section>
  );
}
