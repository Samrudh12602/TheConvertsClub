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
    return (
      <div>
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className={clsx("tnum font-display font-bold leading-none", className, withCode !== null && "opacity-60")}>{formatPaise(v.payablePaise)}</span>
          {v.strikePaise !== null && (
            <span className={clsx("tnum leading-none line-through", strikeSize, strikeClassName ?? "text-dark-muted")}><span className="sr-only">was </span>{formatPaise(v.strikePaise)}</span>
          )}
          {off > 0 && <span className="self-center rounded-md bg-teal/25 px-1.5 py-1 text-[11px] font-extrabold leading-none text-teal-line ring-1 ring-teal/40"><span className="sr-only">{off} percent off</span><span aria-hidden>−{off}%</span></span>}
        </div>
        {eb && (
          compact ? (
            <p className="mt-1.5 text-[11.5px] font-semibold leading-none text-gold">Launch price · {eb.seatsLeft} left</p>
          ) : (
            <div className="mt-3 rounded-xl bg-gold/10 px-3 py-2.5 ring-1 ring-gold/30" role="group" aria-label={`Launch price, ${eb.seatsLeft} of ${eb.limit} seats left`}>
              <div className="flex items-center justify-between gap-3 text-[10.5px] font-extrabold uppercase leading-none tracking-[0.1em]">
                <span className="flex items-center gap-1.5 whitespace-nowrap text-gold"><span aria-hidden className="anim-pulse-soft size-1.5 flex-none rounded-full bg-gold" />Launch price</span>
                <span className="tnum whitespace-nowrap text-dark-text" aria-hidden>{eb.seatsLeft} left</span>
              </div>
              <span aria-hidden className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-gradient-to-r from-[#E3B35A] to-[#d98a93]" style={{ width: `${Math.max(6, Math.round((eb.seatsLeft / eb.limit) * 100))}%` }} /></span>
            </div>
          )
        )}
        {!compact && withCode !== null && ref ? (
          <p className="tnum mt-2.5 flex w-fit items-center gap-1.5 rounded-lg bg-teal/20 px-2.5 py-1.5 text-[12px] font-bold leading-none text-teal-line ring-1 ring-teal/40"><Ticket className="size-3.5" aria-hidden />{formatPaise(withCode)} <span className="font-medium">with your code {ref.code}</span></p>
        ) : !compact && !ref && !product.withAdmin && product.mentorPricePaise !== null ? (
          <p className="mt-2.5 flex w-fit max-w-full items-center gap-1.5 rounded-lg border border-dashed border-teal/50 px-2.5 py-1.5 text-[11.5px] leading-none text-teal-line"><Ticket className="size-3.5 flex-none" aria-hidden /><span className="tnum font-bold">{formatPaise(product.mentorPricePaise)}</span><span className="whitespace-nowrap">with mentor code</span></p>
        ) : null}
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
