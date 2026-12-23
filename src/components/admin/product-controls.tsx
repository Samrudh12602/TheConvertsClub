"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createCouponAction, createProductAction, toggleCouponAction, updateProductAction, updateProductDetailsAction } from "@/app/admin/actions";

export function ProductRow({ id, name, pricePaise, mrpPaise, mentorPricePaise, earlyBirdPricePaise, earlyBirdSeats, earlyBirdTaken, active }: { id: string; name: string; pricePaise: number; mrpPaise: number | null; mentorPricePaise: number | null; earlyBirdPricePaise: number | null; earlyBirdSeats: number | null; earlyBirdTaken: number; active: boolean }) {
  const router = useRouter();
  const [v, setV] = useState({ price: (pricePaise / 100).toString(), mrp: mrpPaise ? (mrpPaise / 100).toString() : "", mentorPrice: mentorPricePaise ? (mentorPricePaise / 100).toString() : "", earlyPrice: earlyBirdPricePaise ? (earlyBirdPricePaise / 100).toString() : "", earlySeats: earlyBirdSeats ? String(earlyBirdSeats) : "", active });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <tr className="border-b border-line-soft last:border-b-0">
      <td className="px-3.5 py-2.5 text-ink-body">{name}</td>
      <td className="px-3.5 py-2"><input type="number" aria-label="Price in rupees" value={v.price} onChange={(e) => setV({ ...v, price: e.target.value })} className="w-24 rounded-lg border border-line-strong bg-white px-2 py-1.5 text-[12.5px]" /></td>
      <td className="px-3.5 py-2"><input type="number" aria-label="MRP in rupees" value={v.mrp} onChange={(e) => setV({ ...v, mrp: e.target.value })} placeholder="—" className="w-24 rounded-lg border border-line-strong bg-white px-2 py-1.5 text-[12.5px]" /></td>
      <td className="px-3.5 py-2"><input type="number" aria-label="Mentor code price in rupees" value={v.mentorPrice} onChange={(e) => setV({ ...v, mentorPrice: e.target.value })} placeholder="—" className="w-24 rounded-lg border border-line-strong bg-white px-2 py-1.5 text-[12.5px]" /></td>
      <td className="px-3.5 py-2">
        <div className="flex items-center gap-1.5">
          <input type="number" aria-label="Early-bird price" value={v.earlyPrice} onChange={(e) => setV({ ...v, earlyPrice: e.target.value })} placeholder="₹" className="w-20 rounded-lg border border-line-strong bg-white px-2 py-1.5 text-[12.5px]" />
          <span className="text-[11px] text-ink-faint">for</span>
          <input type="number" aria-label="Early-bird seats" value={v.earlySeats} onChange={(e) => setV({ ...v, earlySeats: e.target.value })} placeholder="seats" className="w-16 rounded-lg border border-line-strong bg-white px-2 py-1.5 text-[12.5px]" />
        </div>
        {earlyBirdSeats ? <p className="mt-1 text-[10.5px] text-ink-faint">{earlyBirdTaken} of {earlyBirdSeats} taken</p> : null}
      </td>
      <td className="px-3.5 py-2"><input type="checkbox" aria-label="Active" checked={v.active} onChange={(e) => setV({ ...v, active: e.target.checked })} /></td>
      <td className="px-3.5 py-2">
        <Button size="sm" variant="secondary" disabled={busy} onClick={async () => { setBusy(true); const r = await updateProductAction({ id, pricePaise: Math.round(Number(v.price) * 100), mrpPaise: v.mrp ? Math.round(Number(v.mrp) * 100) : undefined, mentorPricePaise: v.mentorPrice ? Math.round(Number(v.mentorPrice) * 100) : undefined, earlyBirdPricePaise: v.earlyPrice ? Math.round(Number(v.earlyPrice) * 100) : undefined, earlyBirdSeats: v.earlySeats ? Number(v.earlySeats) : undefined, active: v.active }); setBusy(false); setMsg(r.ok ? "Saved" : r.error); if (r.ok) router.refresh(); }}>{busy ? "…" : "Save"}</Button>
        {msg && <span className={`ml-2 text-[11px] ${msg === "Saved" ? "text-green" : "text-oxblood"}`}>{msg}</span>}
      </td>
    </tr>
  );
}

export function CouponForm() {
  const router = useRouter();
  const [v, setV] = useState({ code: "", type: "PERCENT", value: "10", maxUses: "", expiresAt: "" });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form className="flex flex-wrap items-end gap-2.5" onSubmit={async (e) => { e.preventDefault(); setBusy(true); const r = await createCouponAction(v); setBusy(false); setMsg({ ok: r.ok, text: r.ok ? "Created." : r.error }); if (r.ok) { setV({ code: "", type: "PERCENT", value: "10", maxUses: "", expiresAt: "" }); router.refresh(); } }}>
      <div><label className="type-label mb-1.5 block text-ink-faint">Code</label><input aria-label="Code" required value={v.code} onChange={(e) => setV({ ...v, code: e.target.value.toUpperCase() })} className="min-h-11 w-32 rounded-lg border border-line-strong bg-white px-2.5 text-[13px]" /></div>
      <div><label className="type-label mb-1.5 block text-ink-faint">Type</label><select aria-label="Type" value={v.type} onChange={(e) => setV({ ...v, type: e.target.value })} className="min-h-11 rounded-lg border border-line-strong bg-white px-2.5 text-[13px]"><option value="PERCENT">Percent</option><option value="FLAT">Flat (₹)</option></select></div>
      <div><label className="type-label mb-1.5 block text-ink-faint">Value</label><input aria-label="Value" type="number" required value={v.value} onChange={(e) => setV({ ...v, value: e.target.value })} className="min-h-11 w-20 rounded-lg border border-line-strong bg-white px-2.5 text-[13px]" /></div>
      <div><label className="type-label mb-1.5 block text-ink-faint">Max uses</label><input aria-label="Max uses" type="number" value={v.maxUses} onChange={(e) => setV({ ...v, maxUses: e.target.value })} placeholder="∞" className="min-h-11 w-20 rounded-lg border border-line-strong bg-white px-2.5 text-[13px]" /></div>
      <div><label className="type-label mb-1.5 block text-ink-faint">Expires</label><input aria-label="Expires" type="date" value={v.expiresAt} onChange={(e) => setV({ ...v, expiresAt: e.target.value })} className="min-h-11 rounded-lg border border-line-strong bg-white px-2.5 text-[13px]" /></div>
      <Button type="submit" disabled={busy}>{busy ? "…" : "Create coupon"}</Button>
      {msg && <p className={`w-full text-xs ${msg.ok ? "text-green" : "text-oxblood"}`}>{msg.text}</p>}
    </form>
  );
}

export function CouponToggle({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return <Button size="sm" variant="secondary" disabled={busy} onClick={async () => { setBusy(true); await toggleCouponAction(id, !active); setBusy(false); router.refresh(); }}>{busy ? "…" : active ? "Deactivate" : "Activate"}</Button>;
}

// ───────────── Product details: edit a pack, or add a new one ─────────────

export interface EditableProduct { id: string; slug: string; name: string; summary: string; includes: string[]; badge: string | null; sortOrder: number; credits: { kind: string; quantity: number }[] }

const CREDIT_LABELS: [string, string][] = [
  ["PI", "Mock PI"], ["PANEL_PI", "Panel PI"], ["PI_DIRECT", "One-to-one mock interview (owner)"], ["GD", "GD/GE batch"], ["WAT", "WAT evaluation"],
  ["SOP_BASIC", "Basic SOP review"], ["SOP_DETAILED", "Detailed SOP review"], ["SOP_REVISION", "SOP revision"], ["STRATEGY", "Strategy call"], ["STRATEGY_DIRECT", "Strategy call (bought alone, owner)"],
  ["GUIDANCE", "Guidance call"], ["TRIAL_GUIDANCE", "Guidance call (trial)"], ["TRIAL_PI", "Trial mock PI"], ["XAT_MOCK", "XAT mock"], ["CAT_MOCK", "CAT mock"], ["SNAP_MOCK", "SNAP mock"],
];
const field = "w-full rounded-lg border border-line-strong bg-white px-2.5 py-2 text-[13px]";
const WHATSAPP_LINE = "Personalised mentorship on WhatsApp and chat until your last interview (up to 60 days)";

function CreditRows({ rows, setRows }: { rows: { kind: string; quantity: string }[]; setRows: (r: { kind: string; quantity: string }[]) => void }) {
  return (
    <div className="flex flex-col gap-2">
      {rows.map((r, i) => (
        <div key={i} className="flex items-center gap-2">
          <select aria-label="Session type" value={r.kind} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, kind: e.target.value } : x)))} className={`${field} max-w-[280px]`}>{CREDIT_LABELS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          <span className="text-[12px] text-ink-faint">×</span>
          <input aria-label="How many" type="number" min={1} value={r.quantity} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, quantity: e.target.value } : x)))} className={`${field} w-20`} />
          <button type="button" onClick={() => setRows(rows.filter((_, j) => j !== i))} className="text-[12px] font-semibold text-oxblood">Remove</button>
        </div>
      ))}
      <button type="button" onClick={() => setRows([...rows, { kind: "PI", quantity: "1" }])} className="w-fit text-[12.5px] font-semibold text-oxblood">+ Add a session type</button>
    </div>
  );
}

/** Pick a product and change its name, summary, bullets, badge, order and the sessions it grants. Price, early bird and on/off are in the table above. */
export function ProductDetailsEditor({ products }: { products: EditableProduct[] }) {
  const router = useRouter();
  const [id, setId] = useState(products[0]?.id ?? "");
  const p = products.find((x) => x.id === id);
  if (!p) return null;
  return <DetailsForm key={p.id} p={p} products={products} id={id} setId={setId} onSaved={() => router.refresh()} />;
}

function DetailsForm({ p, products, id, setId, onSaved }: { p: EditableProduct; products: EditableProduct[]; id: string; setId: (v: string) => void; onSaved: () => void }) {
  const [v, setV] = useState({ name: p.name, summary: p.summary, includes: p.includes.join("\n"), badge: p.badge ?? "", sortOrder: String(p.sortOrder) });
  const [rows, setRows] = useState(p.credits.map((c) => ({ kind: c.kind, quantity: String(c.quantity) })));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const lines = v.includes.split("\n").map((l) => l.trim()).filter(Boolean);
  return (
    <form className="flex flex-col gap-3.5" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true);
      const r = await updateProductDetailsAction({ id, name: v.name, summary: v.summary, includes: lines, badge: v.badge || undefined, sortOrder: v.sortOrder, credits: rows.map((x) => ({ kind: x.kind, quantity: x.quantity })) });
      setBusy(false); setMsg({ ok: r.ok, text: r.ok ? r.message ?? "Saved." : r.error }); if (r.ok) onSaved();
    }}>
      <div><label className="type-label mb-1.5 block text-ink-faint">Product</label><select aria-label="Product to edit" value={id} onChange={(e) => setId(e.target.value)} className={`${field} max-w-[420px]`}>{products.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.slug})</option>)}</select></div>
      <div className="grid gap-3.5 sm:grid-cols-[2fr_1fr_90px]">
        <div><label className="type-label mb-1.5 block text-ink-faint">Name</label><input aria-label="Name" required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} className={field} /></div>
        <div><label className="type-label mb-1.5 block text-ink-faint">Badge</label><input aria-label="Badge" value={v.badge} onChange={(e) => setV({ ...v, badge: e.target.value })} placeholder="e.g. 6 PIs" className={field} /></div>
        <div><label className="type-label mb-1.5 block text-ink-faint">Order</label><input aria-label="Order" type="number" value={v.sortOrder} onChange={(e) => setV({ ...v, sortOrder: e.target.value })} className={field} /></div>
      </div>
      <div><label className="type-label mb-1.5 block text-ink-faint">Summary</label><textarea aria-label="Summary" required rows={2} value={v.summary} onChange={(e) => setV({ ...v, summary: e.target.value })} className={field} /></div>
      <div>
        <label className="type-label mb-1.5 block text-ink-faint">What is included (one line each)</label>
        <textarea aria-label="What is included" rows={7} value={v.includes} onChange={(e) => setV({ ...v, includes: e.target.value })} className={field} />
        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11.5px] text-ink-faint">
          <span>{lines.some((l) => /whatsapp/i.test(l)) ? "Shows the WhatsApp + chat mentorship tag." : "No mentorship line: no tag shown."}</span>
          {!lines.some((l) => /whatsapp/i.test(l)) && <button type="button" onClick={() => setV({ ...v, includes: [...lines, WHATSAPP_LINE].join("\n") })} className="font-semibold text-oxblood">Add the mentorship line</button>}
        </div>
      </div>
      <div><label className="type-label mb-1.5 block text-ink-faint">Sessions the buyer gets</label><CreditRows rows={rows} setRows={setRows} /></div>
      <div className="flex flex-wrap items-center gap-3"><Button type="submit" disabled={busy}>{busy ? "…" : "Save details"}</Button>{msg && <p className={`text-xs ${msg.ok ? "text-green" : "text-oxblood"}`}>{msg.text}</p>}</div>
      <p className="text-[11.5px] leading-[1.5] text-ink-faint">Changing the sessions only affects people who buy from now on. Students who already bought keep what they were given.</p>
    </form>
  );
}

/** Add a new product. It starts switched off; set the early bird and turn it on from the table when ready. */
export function NewProductForm() {
  const router = useRouter();
  const blank = { slug: "", name: "", kind: "BUNDLE", price: "", summary: "", includes: "", badge: "", sortOrder: "100" };
  const [v, setV] = useState(blank);
  const [rows, setRows] = useState([{ kind: "PI", quantity: "2" }]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form className="flex flex-col gap-3.5" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true);
      const r = await createProductAction({ slug: v.slug, name: v.name, kind: v.kind, pricePaise: Math.round(Number(v.price) * 100), summary: v.summary, includes: v.includes.split("\n").map((l) => l.trim()).filter(Boolean), badge: v.badge || undefined, sortOrder: v.sortOrder, credits: rows.map((x) => ({ kind: x.kind, quantity: x.quantity })) });
      setBusy(false); setMsg({ ok: r.ok, text: r.ok ? r.message ?? "Created." : r.error }); if (r.ok) { setV(blank); setRows([{ kind: "PI", quantity: "2" }]); router.refresh(); }
    }}>
      <div className="grid gap-3.5 sm:grid-cols-[1.5fr_1.5fr_110px_110px]">
        <div><label className="type-label mb-1.5 block text-ink-faint">Name</label><input aria-label="New product name" required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} className={field} /></div>
        <div><label className="type-label mb-1.5 block text-ink-faint">Web address (slug)</label><input aria-label="New product slug" required value={v.slug} onChange={(e) => setV({ ...v, slug: e.target.value.toLowerCase() })} placeholder="xlri-interview-pack" className={field} /></div>
        <div><label className="type-label mb-1.5 block text-ink-faint">Type</label><select aria-label="New product type" value={v.kind} onChange={(e) => setV({ ...v, kind: e.target.value })} className={field}><option value="BUNDLE">Pack</option><option value="SINGLE">Single</option></select></div>
        <div><label className="type-label mb-1.5 block text-ink-faint">Price ₹</label><input aria-label="New product price" type="number" required value={v.price} onChange={(e) => setV({ ...v, price: e.target.value })} className={field} /></div>
      </div>
      <div className="grid gap-3.5 sm:grid-cols-[2fr_1fr_90px]">
        <div><label className="type-label mb-1.5 block text-ink-faint">Summary</label><input aria-label="New product summary" required value={v.summary} onChange={(e) => setV({ ...v, summary: e.target.value })} className={field} /></div>
        <div><label className="type-label mb-1.5 block text-ink-faint">Badge</label><input aria-label="New product badge" value={v.badge} onChange={(e) => setV({ ...v, badge: e.target.value })} className={field} /></div>
        <div><label className="type-label mb-1.5 block text-ink-faint">Order</label><input aria-label="New product order" type="number" value={v.sortOrder} onChange={(e) => setV({ ...v, sortOrder: e.target.value })} className={field} /></div>
      </div>
      <div><label className="type-label mb-1.5 block text-ink-faint">What is included (one line each)</label><textarea aria-label="New product includes" rows={5} value={v.includes} onChange={(e) => setV({ ...v, includes: e.target.value })} className={field} /></div>
      <div><label className="type-label mb-1.5 block text-ink-faint">Sessions the buyer gets</label><CreditRows rows={rows} setRows={setRows} /></div>
      <div className="flex flex-wrap items-center gap-3"><Button type="submit" disabled={busy}>{busy ? "…" : "Create (switched off)"}</Button>{msg && <p className={`text-xs ${msg.ok ? "text-green" : "text-oxblood"}`}>{msg.text}</p>}</div>
    </form>
  );
}
