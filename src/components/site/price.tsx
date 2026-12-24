import clsx from "clsx";
import { Ticket } from "lucide-react";
import { priceView, type CatalogProduct } from "@/lib/pricing";
import { formatPaise } from "@/lib/money";
import { getReferral, referralPrice } from "@/server/referral";

/** Enrolled-only products (e.g. Additional PI) are never buyable from the public site — only from
 * inside the student portal once actually enrolled. Public pages show the price but no buy action. */
export const isPubliclyPurchasable = (p: CatalogProduct) => !p.enrolledOnly;

export function buyHref(p: CatalogProduct): string {
  return `/checkout?product=${p.slug}`;
}

export function buyLabel(p: CatalogProduct, style: "short" | "long" = "short"): string {
  return style === "long" ? `Buy ${p.name}` : "Buy";
}

/** Shown in place of a Buy button for enrolled-only products on public pages. */
export function EnrolledOnlyNote({ className }: { className?: string }) {
  return (
    <p className={className ?? "text-center text-[11.5px] leading-[1.4] text-ink-faint"}>
      For enrolled students only
    </p>
  );
}

export async function Price({
  product,
  className,
  strikeClassName,
  strikeSize = "text-[12.5px]",
  onDark = false,
  compact = false,
}: {
  product: CatalogProduct;
  className?: string;
  strikeClassName?: string;
  strikeSize?: string;
  onDark?: boolean;
  /** On dark pages: price, struck price and the percentage off only (no seat meter or code line). For list rows. */
  compact?: boolean;
}) {
  const v = priceView(product);
  // Only a visitor who has entered a mentor's code sees the mentor price.
  const ref = await getReferral();
  const withCode = referralPrice(product, ref);
  if (onDark) {
    const off = v.strikePaise !== null && v.strikePaise > v.payablePaise ? Math.round(((v.strikePaise - v.payablePaise) / v.strikePaise) * 100) : 0;
    const eb = product.earlyBird && product.earlyBird.seatsLeft > 0 ? product.earlyBird : null;
    const mentorOffer = !ref && !product.withAdmin && product.mentorPricePaise !== null;
    const pay = withCode !== null ? withCode : v.payablePaise;
    return (
      <div>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className={clsx("tnum font-display font-bold leading-none", className)}>{formatPaise(pay)}</span>
          {(withCode !== null || v.strikePaise !== null) && (
            <span className={clsx("tnum leading-none line-through decoration-2", strikeSize, strikeClassName ?? "text-dark-muted")}><span className="sr-only">was </span>{formatPaise(withCode !== null ? v.payablePaise : v.strikePaise!)}</span>
          )}
          {off > 0 && withCode === null && compact && <span className="self-center rounded-md bg-gold/15 px-1.5 py-1 text-[11px] font-extrabold leading-none text-gold ring-1 ring-gold/30"><span className="sr-only">{off} percent off</span><span aria-hidden>−{off}%</span></span>}
        </div>
        {eb && <p className={clsx("mt-2 font-semibold leading-[1.35] text-blush", compact ? "text-[11.5px]" : "text-[14px]")}>Launch price · {eb.seatsLeft} of {eb.limit} seats left</p>}
        {!compact && withCode !== null && ref && (
          <p className="tnum mt-3 flex items-center gap-2 rounded-xl bg-gold/15 px-3.5 py-2.5 text-[13px] font-semibold leading-snug text-surface ring-1 ring-gold/50"><Ticket className="size-4 flex-none text-gold" aria-hidden />Code {ref.code} applied: you pay <span className="font-extrabold text-gold">{formatPaise(withCode)}</span></p>
        )}
        {!compact && mentorOffer && (
          <p className="relative mt-3 flex items-center gap-2.5 overflow-hidden rounded-xl border border-dashed border-gold/60 bg-gold/10 px-3.5 py-2.5 text-[13px] leading-snug text-dark-text">
            <span aria-hidden className="anim-shine pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-white/10 blur-md" />
            <Ticket className="relative size-4 flex-none text-gold" aria-hidden />
            <span className="relative">With a mentor code you pay <span className="tnum text-[16px] font-extrabold text-gold">{formatPaise(product.mentorPricePaise!)}</span></span>
          </p>
        )}
      </div>
    );
  }
  return (
    <div>
      <div className="flex items-baseline gap-2">
        <span className={clsx("tnum font-display font-bold leading-none", className, withCode !== null && "opacity-60")}>{formatPaise(v.payablePaise)}</span>
        {v.strikePaise !== null && (
          <span className={clsx("tnum leading-none line-through", strikeSize, strikeClassName ?? "text-ink-faint")}>
            <span className="sr-only">was </span>
            {formatPaise(v.strikePaise)}
          </span>
        )}
      </div>
      {product.earlyBird && product.earlyBird.seatsLeft > 0 && (
        <p className={clsx("mt-1.5 text-[12px] font-semibold leading-[1.35]", onDark ? "text-blush" : "text-oxblood")}>
          Launch price · {product.earlyBird.seatsLeft} of {product.earlyBird.limit} seats left
        </p>
      )}
      {withCode !== null && ref ? (
        <p className={clsx("tnum mt-1.5 text-[12.5px] font-semibold leading-[1.3]", onDark ? "text-blush" : "text-green")}>
          {formatPaise(withCode)} <span className="font-medium">with your code {ref.code}</span>
        </p>
      ) : !ref && !product.withAdmin && product.mentorPricePaise !== null && (
        // The teaser everyone sees: a mentor code takes it lower. The code itself is never shown here.
        <p className={clsx("mt-1.5 text-[12px] font-medium leading-[1.35]", onDark ? "text-blush" : "text-green")}>
          <span className="tnum font-semibold">{formatPaise(product.mentorPricePaise!)}</span> with a mentor referral code
        </p>
      )}
    </div>
  );
}
