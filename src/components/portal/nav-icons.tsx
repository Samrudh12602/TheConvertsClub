import { FileCheck2, BarChart3, BookOpen, CalendarCheck, CalendarClock, CalendarDays, CalendarPlus, ClipboardList, Circle, CreditCard, FileText, GraduationCap, Inbox, Landmark, LayoutDashboard, LifeBuoy, Mail, MailOpen, MessageSquare, Package, PenSquare, PhoneCall, ScrollText, Settings, TrendingUp, UserRound, Users, Video, Wallet, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "": LayoutDashboard, book: CalendarPlus, gd: Users, sessions: Video, reviews: FileText, progress: TrendingUp, calls: PhoneCall, guidance: Video, library: BookOpen,
  messages: MessageSquare, payments: CreditCard, onboarding: ClipboardList, settings: Settings, help: LifeBuoy, availability: CalendarClock,
  earnings: Wallet, resources: BookOpen, profile: UserRound, analytics: BarChart3, mocks: FileCheck2, inbox: Inbox, students: GraduationCap, mentors: Users, applications: Inbox,
  calendar: CalendarDays, scheduler: CalendarCheck, payouts: Wallet, finance: Landmark, products: Package, communications: Mail, mailbox: MailOpen, content: PenSquare, audit: ScrollText,
};

/** The icon for a portal nav link, by its last path segment ("/admin/finance" -> Landmark). */
export function NavIcon({ href, className }: { href: string; className?: string }) {
  const seg = href.split("?")[0].split("/")[2] ?? "";
  const Icon = ICONS[seg] ?? Circle;
  return <Icon aria-hidden className={className} strokeWidth={1.9} />;
}
