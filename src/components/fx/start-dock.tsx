"use client";

import { useEffect, useState } from "react";

/** The phone bar on /start ("Take it free" and "Buy now"). It stays out of the way while the sign-up box is on screen and appears once you scroll past it. */
export function StartDock() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const form = document.getElementById("start");
    if (!form) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(form);
    return () => io.disconnect();
  }, []);
  return (
    <div aria-hidden={!show} className={`fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[rgba(11,9,7,0.88)] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl transition-all duration-300 sm:hidden ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"}`}>
      <div className="mx-auto flex max-w-[480px] items-stretch gap-2.5">
        <a href="#top" tabIndex={show ? 0 : -1} data-track="start_sticky_free" className="flex-[1.3] rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-3 py-3 text-center font-display text-[15px] font-extrabold uppercase tracking-wide text-[#16130F] no-underline hover:no-underline">Take it free</a>
        <a href="#packs" tabIndex={show ? 0 : -1} data-track="start_sticky_buy" className="flex-1 rounded-xl bg-gradient-to-b from-oxblood-hover to-oxblood-deep px-3 py-3 text-center font-display text-[15px] font-extrabold uppercase tracking-wide text-white no-underline hover:no-underline">Buy now</a>
      </div>
    </div>
  );
}
