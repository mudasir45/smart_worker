import { NextResponse } from "next/server";

const PROVIDER_COOKIE = "wb_provider";
/** Must match `SESSION_COOKIE_NAME` in `@/lib/auth` (avoid importing Node auth in Edge). */
const SESSION_COOKIE = "wb_session";

/** Paths service providers may not open (cookie mirrors DB role). */
const BLOCKED_EXACT = new Set([
  "/how-it-works",
  "/join",
  "/provide-service",
  "/find-workers",
  "/booking",
]);

export function middleware(request) {
  const { pathname } = request.nextUrl;

  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    if (!request.cookies.get(SESSION_COOKIE)?.value) {
      const next = encodeURIComponent(pathname + request.nextUrl.search);
      return NextResponse.redirect(new URL(`/login?next=${next}`, request.url));
    }
  }

  const isProvider = request.cookies.get(PROVIDER_COOKIE)?.value === "1";
  if (!isProvider) {
    return NextResponse.next();
  }

  if (pathname === "/my-requests") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (BLOCKED_EXACT.has(pathname)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (pathname.startsWith("/provider/")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
