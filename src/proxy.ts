import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { roleHome } from "@/lib/roles";
import { STUDENT_MODE_COOKIE, VIEW_AS_HEADER, isStudentModePath, parseModeCookie } from "@/lib/student-mode";

/**
 * First line of defence for the three portals: no session -> /login, wrong role -> your own home.
 * Every page and action re-checks on the server (requireRole) and scopes its queries; this only stops
 * unauthenticated traffic early. (Next.js 16 renamed middleware to proxy.)
 */
const AREAS = [
  { prefix: "/student", roles: ["STUDENT", "ADMIN"] }, // Admin only in Student mode (checked below)
  { prefix: "/mentor", roles: ["MENTOR", "ADMIN"] }, // Admin's Mentor mode; the page checks for a mentor profile
  { prefix: "/admin", roles: ["ADMIN"] },
];

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const area = AREAS.find((a) => pathname === a.prefix || pathname.startsWith(a.prefix + "/"));
  // Never trust the view-as header from outside: it is set below, for an admin in Student mode, and nowhere else.
  const forward = new Headers(req.headers);
  forward.delete(VIEW_AS_HEADER);
  // Outside the three portals this only adds the header for an admin in Student mode; it never redirects or changes caching.
  if (!area) {
    const raw = req.cookies.get(STUDENT_MODE_COOKIE)?.value;
    if (raw && isStudentModePath(pathname)) {
      const mode = parseModeCookie(raw);
      const t = mode ? await getToken({ req, secret: process.env.AUTH_SECRET, secureCookie: req.nextUrl.protocol === "https:", salt: req.nextUrl.protocol === "https:" ? "__Secure-authjs.session-token" : "authjs.session-token" }) : null;
      if (mode && t?.role === "ADMIN") forward.set(VIEW_AS_HEADER, mode.personaId);
    }
    return NextResponse.next({ request: { headers: forward } });
  }

  const secure = req.nextUrl.protocol === "https:";
  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
    secureCookie: secure,
    salt: secure ? "__Secure-authjs.session-token" : "authjs.session-token",
  });

  if (!token?.uid) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  const mode = token.role === "ADMIN" ? parseModeCookie(req.cookies.get(STUDENT_MODE_COOKIE)?.value) : null;
  if (mode && isStudentModePath(pathname)) forward.set(VIEW_AS_HEADER, mode.personaId);
  // An admin reaches /student only through Student mode; otherwise they go back to the console.
  if (area?.prefix === "/student" && token.role === "ADMIN" && !mode) return NextResponse.redirect(new URL("/admin", req.url));
  if (area && (!token.role || !area.roles.includes(token.role))) return NextResponse.redirect(new URL(roleHome(token.role), req.url));

  const res = NextResponse.next({ request: { headers: forward } });
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

export const config = {
  matcher: ["/student/:path*", "/mentor/:path*", "/admin/:path*", "/exam/:path*", "/checkout/:path*", "/api/mock-images/:path*", "/api/mocks/:path*", "/api/reviews/:path*", "/api/notifications/:path*", "/api/account/:path*", "/api/profile-docs/:path*", "/api/files/:path*", "/api/receipts/:path*", "/api/avatar/:path*"],
};
