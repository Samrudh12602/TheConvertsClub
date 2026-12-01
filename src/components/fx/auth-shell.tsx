import { PageShell } from "@/components/fx/shell";
import { Particles } from "@/components/fx/particles";

/**
 * The frame for sign-in, sign-up, checkout and the other one-job pages: the same dark backdrop, a soft gold glow behind the card, and the
 * card itself (which stays a light, high-contrast card so forms stay easy to read) centred in a narrow column. No loud motion near a form.
 */
export function AuthShell({ children, max = "max-w-[420px]", motes = false }: { children: React.ReactNode; max?: string; motes?: boolean }) {
  return (
    <PageShell rail={[]}>
      <div className="relative isolate min-h-[calc(100svh-64px)] overflow-hidden">
        <span aria-hidden className="anim-aurora-a absolute -left-32 top-[-12%] -z-10 size-[560px] rounded-full bg-oxblood/55 blur-[110px] max-sm:size-[320px] max-sm:blur-[60px]" />
        <span aria-hidden className="anim-aurora-b absolute -right-24 bottom-[-18%] -z-10 size-[520px] rounded-full bg-gold/30 blur-[110px] max-sm:size-[300px] max-sm:blur-[60px]" />
        <span aria-hidden className="grid-lines absolute inset-0 -z-10" />
        {motes && <Particles className="pointer-events-none absolute inset-0 -z-10 size-full" />}
        <span aria-hidden className="grain pointer-events-none absolute inset-0 -z-10" />
        <div className={`relative mx-auto w-full px-5 py-12 sm:py-16 ${max}`}>
          <span aria-hidden className="absolute inset-x-10 top-1/4 -z-10 h-1/2 rounded-full bg-gold/15 blur-[90px]" />
          {children}
        </div>
      </div>
    </PageShell>
  );
}
