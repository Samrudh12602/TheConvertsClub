"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { PIXEL_COOKIE, PIXEL_ID, pixel } from "@/lib/meta-pixel";

/** The owner's own pages are never sent to Meta: their addresses carry student ids. */
const skip = (path: string) => path === "/admin" || path.startsWith("/admin/");

/**
 * Meta Pixel for the whole site, mounted once in the root layout. The base code fires the first PageView; every later client-side
 * route change fires one more (the first render is skipped, so nothing double-fires). Does nothing when NEXT_PUBLIC_META_PIXEL_ID is unset.
 */
export function MetaPixel() {
  const pathname = usePathname();
  const hidden = skip(pathname);
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (!PIXEL_ID || hidden) return;
    if (last.current === null) last.current = pathname; // first load: the base code below sends this PageView
    else if (last.current !== pathname) { last.current = pathname; pixel("PageView"); }
    // A sign-up on the previous page leaves a one-minute cookie; turn it into CompleteRegistration, once.
    if (document.cookie.split("; ").some((c) => c === `${PIXEL_COOKIE}=reg`)) {
      document.cookie = `${PIXEL_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`;
      pixel("CompleteRegistration", { content_name: "Student sign-up", status: true });
    }
  }, [pathname, hidden]);

  if (!PIXEL_ID || hidden) return null;
  const base = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL_ID}');fbq('track','PageView');`;
  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: base }} />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img height="1" width="1" style={{ display: "none" }} alt="" src={`https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1`} />
      </noscript>
    </>
  );
}
