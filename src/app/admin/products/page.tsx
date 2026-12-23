import Link from "next/link";
import { PortalPage } from "@/components/portal/portal-page";
import { Package, Sparkles, Tag, TicketPercent } from "lucide-react";
import { Avatar, Empty, Kpi, KpiGrid, Panel } from "@/components/portal/ui";
import { CouponForm, CouponToggle, NewProductForm, ProductDetailsEditor, ProductRow } from "@/components/admin/product-controls";
import { db } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { earlyBirdTaken } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Products" };
const nm = (n?: string | null) => n?.replace(/\s*\(demo.*?\)/, "") ?? "—";

export default async function ProductsPage() {
  const [products, coupons] = await Promise.all([
    db.product.findMany({ orderBy: { sortOrder: "asc" }, include: { credits: true, _count: { select: { enrollments: true } } } }),
    // Every coupon, generic and mentor — one place to see every code and how much it's actually
    // been used, not split across pages. A mentor's own row still links to their full breakdown.
    db.coupon.findMany({ orderBy: [{ usedCount: "desc" }, { createdAt: "desc" }], include: { mentor: { include: { user: { select: { name: true } } } } } }),
  ]);
  const taken = await earlyBirdTaken();
  return (
    <PortalPage width="max-w-[1000px]">
      <KpiGrid>
        <Kpi label="Active products" value={products.filter((p) => p.active).length} note={`${products.length} in the catalog`} icon={<Package />} accent="indigo" />
        <Kpi label="Plans sold" value={products.reduce((n, p) => n + p._count.enrollments, 0)} note="All time" icon={<Tag />} accent="teal" />
        <Kpi label="Early-bird seats taken" value={[...taken.values()].reduce((n, v) => n + v, 0)} note="Across early-bird products" icon={<Sparkles />} accent="gold" />
        <Kpi label="Coupons live" value={coupons.filter((c) => c.active).length} note={`${coupons.reduce((n, c) => n + c.usedCount, 0)} uses in total`} icon={<TicketPercent />} accent="oxblood" />
      </KpiGrid>
      <Panel title="Catalog" flush={false}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-[12.5px]">
            <thead><tr className="border-b border-line">{["Product", "Price ₹", "MRP ₹", "Mentor code ₹", "Early bird", "Active", ""].map((h) => <th key={h} className="type-label px-3.5 py-2 text-ink-faint">{h}</th>)}</tr></thead>
            <tbody>{products.map((p) => <ProductRow key={p.id} id={p.id} name={`${p.name} · ${p._count.enrollments} sold`} pricePaise={p.pricePaise} mrpPaise={p.mrpPaise} mentorPricePaise={p.mentorPricePaise} earlyBirdPricePaise={p.earlyBirdPricePaise} earlyBirdSeats={p.earlyBirdSeats} earlyBirdTaken={taken.get(p.id) ?? 0} active={p.active} />)}</tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Edit a product" flush={false}>
        <ProductDetailsEditor products={products.map((p) => ({ id: p.id, slug: p.slug, name: p.name, summary: p.summary, includes: p.includes, badge: p.badge, sortOrder: p.sortOrder, credits: p.credits.map((c) => ({ kind: c.kind, quantity: c.quantity })) }))} />
      </Panel>
      <Panel title="Add a new product" flush={false}><NewProductForm /></Panel>
      <Panel title="Coupons">
        <div className="border-b border-line-soft p-3.5"><CouponForm /></div>
        {coupons.length === 0 ? <Empty>No coupons yet.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-[12.5px]">
              <thead><tr className="border-b border-line">{["Code", "Owner", "Discount", "Used", "Active"].map((h) => <th key={h} className="type-label px-3.5 py-2 text-ink-faint">{h}</th>)}</tr></thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c.id} className="border-b border-line-soft last:border-b-0">
                    <td className="px-3.5 py-2.5"><span className="tnum rounded-lg border border-dashed border-line-strong bg-surface px-2.5 py-1 font-semibold tracking-wide text-ink">{c.code}</span></td>
                    <td className="px-3.5 py-2.5 text-ink-2">
                      {c.mentor ? <Link href={`/admin/mentors/${c.mentor.id}`} className="inline-flex items-center gap-2 font-medium text-oxblood no-underline hover:underline"><Avatar name={nm(c.mentor.user.name)} size={24} />{nm(c.mentor.user.name)}</Link> : <span className="text-ink-faint">General</span>}
                    </td>
                    <td className="px-3.5 py-2.5 text-ink-2">{c.type === "PERCENT" ? `${c.value}%` : `₹${c.value / 100}`}</td>
                    <td className="px-3.5 py-2.5 text-ink-body"><span className="tnum font-semibold">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ""}</span>{c.maxUses ? <span className="mt-1 block h-1.5 w-24 overflow-hidden rounded-full bg-line-soft"><span className="block h-full rounded-full bg-oxblood" style={{ width: `${Math.min(100, (c.usedCount / c.maxUses) * 100)}%` }} /></span> : null}{c.expiresAt ? <span className="text-[11px] text-ink-faint"> · expires {fmtDate(c.expiresAt)}</span> : null}</td>
                    <td className="px-3.5 py-2.5"><CouponToggle id={c.id} active={c.active} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </PortalPage>
  );
}
