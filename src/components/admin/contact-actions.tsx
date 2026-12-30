import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { waNumber } from "@/lib/wa";

const btn = "flex size-9 items-center justify-center rounded-lg border border-line bg-card text-ink-muted shadow-xs transition hover:-translate-y-0.5 hover:border-oxblood hover:text-oxblood";

/** Email, WhatsApp and call, straight from a list, without opening the person's page. */
export function ContactActions({ name, email, phone }: { name: string; email: string; phone: string | null }) {
  const wa = waNumber(phone);
  return (
    <span className="flex justify-end gap-1.5 px-3.5 pb-2 pt-1.5 md:absolute md:-top-3 md:right-10 md:p-0 md:opacity-0 md:transition-opacity md:group-focus-within/row:opacity-100 md:group-hover/row:opacity-100">
      <Link href={`/admin/mailbox?tab=mail&compose=1&from=support&to=${encodeURIComponent(email)}`} prefetch={false} className={btn} aria-label={`Email ${name}`} title="Write an email"><Mail className="size-4" aria-hidden /></Link>
      {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className={btn} aria-label={`WhatsApp ${name}`} title="WhatsApp"><MessageCircle className="size-4" aria-hidden /></a>}
      {wa && <a href={`tel:+${wa}`} className={btn} aria-label={`Call ${name}`} title={phone ?? "Call"}><Phone className="size-4" aria-hidden /></a>}
    </span>
  );
}
