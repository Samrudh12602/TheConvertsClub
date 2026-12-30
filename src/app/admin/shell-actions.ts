"use server";

import { z } from "zod";
import { adminDb } from "@/server/demo";
import { rateLimit } from "@/server/ratelimit";
import { requireAdmin } from "@/server/session";

export interface Found { kind: "Student" | "Mentor" | "Product" | "Order"; label: string; sub: string; href: string }

const nm = (n?: string | null) => n?.replace(/\s*\(demo.*?\)/, "").trim() || "";

/** People, products and payments matching what the admin typed in the search box. */
export async function adminSearchAction(input: string): Promise<Found[]> {
  const user = await requireAdmin();
  const q = z.string().trim().min(2).max(60).safeParse(input);
  if (!q.success || !(await rateLimit(`admin:search:${user.id}`, 300, 600)).ok) return [];
  const has = { contains: q.data, mode: "insensitive" as const };
  const db = await adminDb();
  const [students, mentors, products, orders] = await Promise.all([
    db.user.findMany({ where: { role: "STUDENT", OR: [{ name: has }, { email: has }, { phone: { contains: q.data } }] }, take: 6, orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, phone: true } }),
    db.mentorProfile.findMany({ where: { isAdminMentor: false, user: { OR: [{ name: has }, { email: has }] } }, take: 4, select: { id: true, user: { select: { name: true, email: true } } } }),
    db.product.findMany({ where: { name: has }, take: 4, orderBy: { sortOrder: "asc" }, select: { id: true, name: true, active: true } }),
    db.order.findMany({ where: { OR: [{ guestEmail: has }, { guestName: has }] }, take: 4, orderBy: { createdAt: "desc" }, select: { userId: true, guestName: true, status: true, amountPaise: true, product: { select: { name: true } } } }),
  ]);
  return [
    ...students.map((s) => ({ kind: "Student" as const, label: nm(s.name) || s.email, sub: [s.email, s.phone].filter(Boolean).join(" · "), href: `/admin/students/${s.id}` })),
    ...mentors.map((m) => ({ kind: "Mentor" as const, label: nm(m.user.name) || m.user.email, sub: m.user.email, href: `/admin/mentors/${m.id}` })),
    ...products.map((p) => ({ kind: "Product" as const, label: p.name, sub: p.active ? "On sale" : "Switched off", href: "/admin/products" })),
    ...orders.map((o) => ({ kind: "Order" as const, label: `${nm(o.guestName)} · ${o.product.name}`, sub: `₹${o.amountPaise / 100} · ${o.status.toLowerCase().replace(/_/g, " ")}`, href: o.userId ? `/admin/students/${o.userId}` : "/admin/finance" })),
  ];
}
