import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "__session";

/**
 * Optimistic edge gate (Next.js 16 Proxy): redirects unauthenticated page
 * requests missing the `__session` cookie to `/login` with HTTP 307 before
 * rendering or streaming protected routes. Cryptographic verification and
 * custom-claim `admin: true` checks still execute server-side in every layout,
 * page, and API route.
 */
export function proxy(request: NextRequest) {
  const hasSessionCookie = Boolean(
    request.cookies.get(SESSION_COOKIE_NAME)?.value,
  );

  if (!hasSessionCookie) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/onboarding/:path*",
    "/courses/:path*",
    "/admin/:path*",
  ],
};
