"use client";

import { createElement, Fragment } from "react";
import clsx from "clsx";
import { useInView } from "@/components/mocks/analysis/use-in-view";

/**
 * A heading whose words rise in, one after another, when it scrolls into view. The words are ordinary text in the page, so search engines and
 * screen readers get the whole heading. Wrap a phrase in *asterisks* to colour it gold. Plain, finished text for reduced-motion visitors.
 */
export function RevealWords({ text, as = "h2", className, id }: { text: string; as?: "h1" | "h2" | "h3"; className?: string; id?: string }) {
  const [ref, seen] = useInView<HTMLElement>(0.35);
  let n = 0;
  const parts = text.split(/(\*[^*]+\*)/).filter(Boolean);
  return createElement(
    as,
    { ref, id, className },
    parts.flatMap((p) => {
      const accent = p.startsWith("*");
      return (accent ? p.slice(1, -1) : p).split(" ").filter(Boolean).map((w) => {
        const i = n++;
        return (
          <Fragment key={i}>
            <span className="inline-block [perspective:700px]">
              <span className={clsx("inline-block transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", accent && "bg-gradient-to-r from-[#f0c87a] via-[#e3b35a] to-[#d98a93] bg-clip-text text-transparent", seen ? "translate-y-0 opacity-100 [transform:rotateX(0)]" : "translate-y-[0.5em] opacity-0 [transform:rotateX(-40deg)] blur-[6px]")} style={{ transitionDelay: seen ? `${i * 45}ms` : "0ms" }}>{w}</span>
            </span>{" "}
          </Fragment>
        );
      });
    }),
  );
}
