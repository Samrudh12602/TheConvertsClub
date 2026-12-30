"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import { Words } from "@/components/fx/hero";
import { Particles } from "@/components/fx/particles";
import { NavIcon } from "@/components/portal/nav-icons";
import { adminPortal } from "@/lib/portal-nav";

interface Intro { line: string; links?: [string, string][]; waiting?: string; slim?: boolean }

/** What each tab is for, and the places you usually go next from it. */
export const INTRO: Record<string, Intro> = {
  "/admin/inbox": { line: "Everything waiting on you, in one place.", waiting: "waiting on you", links: [["Answer requests", "/admin/scheduler"], ["Open chats", "/admin/messages"]] },
  "/admin/mailbox": { slim: true, line: "Read and send email as support, admin or Samrudh.", links: [["Write an email", "/admin/mailbox?tab=mail&compose=1"], ["Broadcasts", "/admin/communications"]] },
  "/admin/analytics": { line: "Where the money, sign-ups and practice are coming from.", links: [["Finance", "/admin/finance"], ["Students", "/admin/students"]] },
  "/admin/students": { line: "Every sign-up, how far they have got and who needs a nudge.", waiting: "need a look", links: [["Follow-up emails", "/admin/follow-ups"], ["Chats", "/admin/messages"]] },
  "/admin/mentors": { line: "Your team: quality, hours, pay and who needs attention.", links: [["Applications", "/admin/applications"], ["Payouts", "/admin/payouts"]] },
  "/admin/applications": { line: "People who want to mentor, from first read to offer.", waiting: "in the pipeline", links: [["Mentors", "/admin/mentors"]] },
  "/admin/messages": { slim: true, line: "What students and mentors write to you from their portals.", waiting: "awaiting a reply", links: [["Mailbox", "/admin/mailbox"]] },
  "/admin/scheduler": { line: "Confirm requests, give every session a mentor, publish your hours.", waiting: "to act on", links: [["Week calendar", "/admin/calendar"], ["All sessions", "/admin/sessions"]] },
  "/admin/calendar": { slim: true, line: "The week at a glance.", links: [["Assign mentors", "/admin/scheduler"], ["All sessions", "/admin/sessions"]] },
  "/admin/mocks": { line: "Upload papers, preview them and see how students are doing.", links: [["Products", "/admin/products"], ["Analytics", "/admin/analytics"]] },
  "/admin/sessions": { line: "Every call and PI: upcoming, to close and completed.", waiting: "to close", links: [["Schedule", "/admin/scheduler"]] },
  "/admin/reviews": { line: "WAT and SOP submissions and who is reading them.", waiting: "waiting for a mentor", links: [["Mentors", "/admin/mentors"]] },
  "/admin/payouts": { line: "Approve what mentors earned, create a run, mark it paid.", links: [["Finance", "/admin/finance"], ["Mentors", "/admin/mentors"]] },
  "/admin/finance": { line: "What came in, what went out and what you keep.", links: [["Payouts", "/admin/payouts"], ["Products", "/admin/products"]] },
  "/admin/products": { line: "Prices, early-bird seats, packs and coupon codes.", links: [["Finance", "/admin/finance"], ["Site content", "/admin/content"]] },
  "/admin/follow-ups": { line: "Every sign-up, what was sent and what goes out next.", links: [["Students", "/admin/students"], ["Mailbox", "/admin/mailbox"]] },
  "/admin/communications": { line: "Send one announcement to all students or mentors.", links: [["Mailbox", "/admin/mailbox"]] },
  "/admin/content": { line: "Reviews, FAQs, resources and results shown on the site.", links: [["Products", "/admin/products"]] },
  "/admin/settings": { line: "Rules, timings and the health of the system.", links: [["Audit log", "/admin/audit"]] },
  "/admin/audit": { line: "Who did what, newest first.", links: [["Settings", "/admin/settings"]] },
  "/admin/profile": { line: "Your photo, name and sign-in." },
};

/** The animated opening band of every tab except the dashboard, which has its own. */
export function AdminHero({ counts }: { counts: Record<string, number> }) {
  const pathname = usePathname().replace(/\/+$/, "");
  const intro = INTRO[pathname];
  if (!intro) return null;
  const item = adminPortal.groups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label }))).find((i) => i.href === pathname);
  const title = item?.title ?? (pathname.endsWith("calendar") ? "Week calendar" : "Your profile");
  const n = counts[pathname] ?? 0;
  return (
    <div className="px-5 pt-5 sm:px-6 sm:pt-6">
      <section key={pathname} aria-label={title} className={clsx("relative isolate overflow-hidden rounded-3xl bg-night px-5 text-surface shadow-lift ring-1 ring-white/5 sm:px-7", intro.slim ? "py-4" : "py-6 sm:py-7")}>
        <span aria-hidden className="anim-aurora-a pointer-events-none absolute -left-24 -top-28 -z-10 size-80 rounded-full bg-oxblood/50 blur-[80px]" />
        <span aria-hidden className="anim-aurora-b pointer-events-none absolute -bottom-32 right-[8%] -z-10 size-80 rounded-full bg-gold/25 blur-[80px]" />
        <span aria-hidden className="grid-lines pointer-events-none absolute inset-0 -z-10" />
        <Particles className="pointer-events-none absolute inset-0 -z-10 size-full" />
        {!intro.slim && <><div aria-hidden className="pointer-events-none absolute right-10 top-1/2 -z-10 hidden -translate-y-1/2 [perspective:700px] md:block">
          <div className="cube" style={{ ["--s" as string]: "78px" }}><i /><i /><i /><i /><i /><i /></div>
        </div>
        <span aria-hidden className="pointer-events-none absolute right-[42px] top-1/2 -z-10 hidden -translate-y-1/2 text-gold/90 md:block"><NavIcon href={pathname} className="size-4" /></span></>}
        <div className={intro.slim ? "flex flex-wrap items-center gap-x-4 gap-y-2" : "max-w-[680px]"}>
          <p className={clsx("animate-fade-up items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[11px] font-semibold leading-none text-gold", intro.slim ? "hidden" : "inline-flex")}>
            <NavIcon href={pathname} className="size-3.5" />{item?.group ?? "Admin"}
          </p>
          <h1 className={clsx("font-display font-bold leading-[1.1] text-surface", intro.slim ? "text-[22px]" : "mt-3 text-[28px] sm:text-[36px]")}><Words text={title} /></h1>
          <p className={clsx("animate-fade-up text-[13.5px] leading-[1.6] text-dark-body [animation-delay:250ms]", intro.slim ? "hidden lg:block" : "mt-2")}>{intro.line}</p>
          <div className={clsx("flex animate-fade-up flex-wrap items-center gap-2 [animation-delay:350ms]", intro.slim ? "lg:ml-auto" : "mt-4")}>
            {intro.waiting && (
              <span className={clsx("inline-flex min-h-9 items-center gap-2 rounded-xl px-3 text-[12px] font-bold", n ? "bg-gold text-[#1d1712]" : "border border-white/10 bg-white/[0.07] text-surface")}>
                {n ? <><span aria-hidden className="size-1.5 animate-pulse rounded-full bg-[#1d1712]" /><span className="tnum">{n}</span> {intro.waiting}</> : "All clear"}
              </span>
            )}
            {intro.links?.map(([label, href]) => (
              <Link key={href} href={href} className="group/l inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.07] px-3 text-[12px] font-semibold text-surface no-underline backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/[0.14] hover:text-surface hover:no-underline">
                {label}<ArrowRight className="size-3.5 text-gold transition-transform group-hover/l:translate-x-0.5" aria-hidden />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
