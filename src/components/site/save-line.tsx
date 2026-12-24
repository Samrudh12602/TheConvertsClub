import clsx from "clsx";

/**
 * "Bought one by one: ₹3,738. You save ₹739." as a struck-through total and a gold "Save ₹739" tag, so the saving reads at a glance.
 * Any other wording is shown as plain text.
 */
export function SaveLine({ text, className }: { text: string; className?: string }) {
  const m = text.match(/^Bought one by one: (.+?)\. You save (.+?)\.$/);
  if (!m) return <p className={clsx("text-[11.5px] leading-[1.5] text-gold", className)}>{text}</p>;
  return (
    <p className={clsx("flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[11.5px] leading-none", className)}>
      <span className="text-dark-muted">One by one <s className="tnum">{m[1]}</s></span>
      <span className="tnum rounded-md bg-gold/15 px-2 py-1.5 font-extrabold text-gold ring-1 ring-gold/30">Save {m[2]}</span>
    </p>
  );
}
