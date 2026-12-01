import Link from "next/link";
import clsx from "clsx";
import { AuthShell } from "@/components/fx/auth-shell";
import { isProductionEnv } from "@/lib/env";
import { legalDocs, type LegalSlug } from "@/lib/content";

const ORDER: { slug: LegalSlug; label: string }[] = [
  { slug: "terms", label: "Terms" },
  { slug: "privacy", label: "Privacy" },
  { slug: "refunds", label: "Refunds" },
  { slug: "mentor-agreement", label: "Mentor Agreement" },
];

/** A legal document on the dark page: a title, a sticky contents list, and the text itself on a light "paper" card so long reading stays easy. */
export async function LegalPage({ slug }: { slug: LegalSlug }) {
  const doc = (await legalDocs())[slug];
  return (
    <AuthShell max="max-w-[1080px]">
      {!isProductionEnv() && (
        <p className="mb-6 rounded-2xl bg-gold/10 px-5 py-3.5 text-[13px] leading-[1.6] text-gold ring-1 ring-gold/30">Draft shown outside production. Have an Indian advocate review the final text, and a CA review anything about tax, before launch.</p>
      )}
      <nav aria-label="Legal" className="flex flex-wrap gap-2">
        {ORDER.map((o) => (
          <Link key={o.slug} href={`/${o.slug}`} aria-current={o.slug === slug ? "page" : undefined}
            className={clsx("rounded-full px-4 py-2.5 text-[12.5px] font-semibold leading-none no-underline transition-colors hover:no-underline", o.slug === slug ? "bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F]" : "bg-white/[0.07] text-dark-soft ring-1 ring-white/10 hover:bg-white/15 hover:text-surface")}>
            {o.label}
          </Link>
        ))}
      </nav>
      <h1 className="mt-8 font-display text-[34px] font-bold leading-[1.1] tracking-[-0.01em] text-surface sm:text-[48px]">{doc.title}</h1>
      <p className="mt-3 max-w-[64ch] text-pretty text-[15px] leading-[1.7] text-dark-body">{doc.summary}</p>
      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[260px_1fr]">
        <aside aria-label="Contents" className="glass-dark rounded-3xl p-5 ring-1 ring-white/10 lg:sticky lg:top-24">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold">Contents</p>
          <ol className="mt-3 flex flex-col gap-1.5">
            {doc.sections.map((sec, i) => <li key={sec.heading}><a href={`#s${i + 1}`} className="block rounded-lg px-2.5 py-1.5 text-[13px] leading-[1.4] text-dark-soft no-underline hover:bg-white/10 hover:text-surface hover:no-underline"><span className="tnum mr-1.5 text-dark-muted">{i + 1}.</span>{sec.heading}</a></li>)}
          </ol>
        </aside>
        <article className="rounded-3xl bg-card p-6 text-ink shadow-[0_40px_90px_rgba(0,0,0,0.5)] ring-1 ring-black/10 sm:p-9">
          <div className="flex flex-col gap-8">
            {doc.sections.map((sec, i) => (
              <section key={sec.heading} aria-labelledby={`s${i + 1}`} className="scroll-mt-24">
                <h2 id={`s${i + 1}`} className="font-display text-[18px] font-bold leading-[1.35] text-ink">{i + 1}. {sec.heading}</h2>
                <ol className="mt-3 flex flex-col gap-3">
                  {sec.items.map((item, j) => (
                    <li key={j} className="flex gap-3 text-pretty text-[14px] leading-[1.75] text-ink-muted">
                      <span className="tnum w-10 flex-none text-ink-faint">{i + 1}.{j + 1}</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </article>
      </div>
    </AuthShell>
  );
}
