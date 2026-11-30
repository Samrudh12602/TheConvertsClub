"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * On a phone, the main action follows the reader: a slim bar at the bottom that appears once the hero has scrolled away, and steps aside for
 * the closing call to action (which has the same button).
 */
export function MobileDock({ href, label }: { href: string; label: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const final = document.getElementById("home-final");
    let pastHero = false, atEnd = false;
    const upd = () => setShow(pastHero && !atEnd);
    const on = () => { pastHero = window.scrollY > Math.max(500, window.innerHeight * 0.8); upd(); };
    const io = final ? new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; upd(); }) : null;
    if (final && io) io.observe(final);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); io?.disconnect(); };
  }, []);
  return (
    <div aria-hidden={!show} className={`fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 transition-all duration-300 md:hidden ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}>
      <Link href={href} tabIndex={show ? 0 : -1} data-track="home_dock_mock" className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-5 font-display text-[16px] font-extrabold tracking-wide text-[#16130F] no-underline shadow-[0_10px_34px_rgba(0,0,0,0.35)] ring-1 ring-white/30 hover:no-underline">
        {label}<ArrowRight className="size-5" aria-hidden />
      </Link>
    </div>
  );
}
