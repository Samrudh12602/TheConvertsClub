import { Check } from "lucide-react";

/**
 * An envelope that pops in, opens, and lets the letter slide out: the moment after you enter your email. Pure CSS (no script), decorative,
 * and for reduced motion the global rule makes it simply appear open.
 */
export function Envelope({ className }: { className?: string }) {
  return (
    <div aria-hidden className={className}>
      <div className="env relative mx-auto h-[92px] w-[132px] [perspective:600px]">
        <span className="absolute -inset-6 -z-10 rounded-full bg-gold/30 blur-2xl" />
        {/* back of the envelope */}
        <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-[#c98f2a] to-[#a8731c] shadow-[0_18px_40px_rgba(201,143,42,0.45)]" />
        {/* the letter */}
        <div className="env-letter absolute inset-x-3 bottom-3 top-2 rounded-lg bg-white p-2 shadow-md ring-1 ring-black/10 [animation-fill-mode:both]">
          <span className="flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-wide text-teal"><span className="flex size-3.5 items-center justify-center rounded-full bg-teal text-white"><Check className="size-2.5" /></span>Your login link</span>
          <span className="mt-1.5 block h-1.5 w-[80%] rounded-full bg-line" /><span className="mt-1 block h-1.5 w-[60%] rounded-full bg-line" />
        </div>
        {/* front pocket */}
        <div className="absolute inset-x-0 bottom-0 h-[62%] overflow-hidden rounded-b-xl">
          <div className="absolute inset-0 bg-gradient-to-b from-[#e3b35a] to-[#c98f2a]" style={{ clipPath: "polygon(0 0, 50% 55%, 100% 0, 100% 100%, 0 100%)" }} />
        </div>
        {/* the flap that opens */}
        <div className="env-flap absolute inset-x-0 top-0 h-[52%] bg-gradient-to-b from-[#f0c87a] to-[#d9a441]" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
      </div>
    </div>
  );
}
