import Link from "next/link";
import { PORTAL_LABEL, type RoleName } from "@/lib/roles";
import { LogoMark } from "@/components/brand/logo-mark";
import { BUSINESS } from "@/lib/business";
import { CAT_ON, EXAMS_LABEL, SNAP_ON } from "@/lib/cat";
import { ABOUT_ON } from "@/lib/about-flag";

const GROUPS = [
  { title: "Prepare", links: [{ href: "/guidance", label: "1:1 guidance" }, { href: "/packages", label: "Interview prep & packages" }, { href: "/how-it-works", label: "How it works" }, { href: "/mentors", label: "Mentors" }, { href: "/faq", label: "FAQ" }, { href: "/practice", label: "Free practice room" }, { href: "/free-call", label: "Free 15-minute call" }] },
  { title: "Company", links: [...(ABOUT_ON ? [{ href: "/about", label: "About" }] : []), { href: "/become-a-mentor", label: "Become a mentor" }, { href: "/contact", label: "Contact" }] },
  { title: "Legal", links: [{ href: "/terms", label: "Terms" }, { href: "/privacy", label: "Privacy" }, { href: "/refunds", label: "Refunds" }, { href: "/mentor-agreement", label: "Mentor Agreement" }] },
];

export function SiteFooter({ account, comingSoon = false }: { account: { role: RoleName; home: string } | null; comingSoon?: boolean }) {
  const last = account ? { href: account.home, label: PORTAL_LABEL[account.role] } : { href: "/login", label: "Log in" };
  const groups = comingSoon ? [{ title: "Prepare", links: [{ href: "/guidance", label: "1:1 guidance calls" }, { href: "/packages", label: "Interview prep (coming soon)" }, ...(SNAP_ON ? [{ href: "/mocks", label: "SNAP 2026 mocks" }] : []), ...(CAT_ON ? [{ href: "/cat-mocks", label: "CAT 2026 mocks" }] : []), { href: "/xat-mocks", label: "XAT 2027 mocks" }] }, ...GROUPS.slice(1)] : [{ title: "Prepare", links: [{ href: "/packages", label: "Interview prep & packages" }, { href: "/guidance", label: "1:1 guidance" }, { href: "/how-it-works", label: "How it works" }, { href: "/mentors", label: "Mentors" }, { href: "/faq", label: "FAQ" }, { href: "/practice", label: "Free practice room" }, { href: "/free-call", label: "Free 15-minute call" }, ...(SNAP_ON ? [{ href: "/mocks", label: "SNAP 2026 mocks" }] : []), { href: "/xat-mocks", label: "XAT 2027 mocks" }] }, ...GROUPS.slice(1)];
  const link = "block py-1.5 text-[13px] leading-none text-dark-soft no-underline transition-colors hover:text-surface hover:no-underline";
  return (
    <footer className="relative mt-12 overflow-hidden bg-night px-5 pb-8 pt-12">
      <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div className="mx-auto grid max-w-[1120px] gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark tone="paper" className="h-8 w-auto flex-none" />
            <span className="font-display text-base font-bold leading-tight text-surface">The Converts Club</span>
          </div>
          <p className="mt-3.5 max-w-[34ch] text-[13px] leading-[1.7] text-dark-muted">
            {comingSoon ? `${EXAMS_LABEL} mocks on the real exam screen, with an analysis of what went wrong, and one-to-one guidance calls. Interview preparation is coming soon.` : "XAT mocks on the real exam screen, and interview prep (GD, PI, WAT, SOP and institute rounds) run by people who converted. Honest feedback, prices in the open."}
          </p>
          <p className="mt-3.5 text-[13px] leading-[1.9] text-dark-muted">
            <a href={`mailto:${BUSINESS.supportEmail}`} className="text-dark-soft no-underline hover:text-surface hover:no-underline">{BUSINESS.supportEmail}</a>
          </p>
          <Link href={last.href} className="mt-4 inline-flex min-h-9 items-center rounded-lg border border-white/10 bg-white/[0.04] px-3.5 text-[12.5px] font-semibold text-surface no-underline transition-colors hover:bg-white/[0.09] hover:no-underline">{last.label} →</Link>
        </div>
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <p className="type-label mb-2.5 text-dark-muted">{g.title}</p>
            {g.links.map((l) => <Link key={l.href} href={l.href} className={link}>{l.label}</Link>)}
          </nav>
        ))}
      </div>
      <p className="mx-auto mt-10 max-w-[1120px] border-t border-white/10 pt-5 text-[12px] leading-[1.6] text-dark-muted">
        © {new Date().getFullYear()} The Converts Club. Practice and feedback only: we don&apos;t promise admission, and we&apos;re not affiliated with any institute.
      </p>
    </footer>
  );
}
