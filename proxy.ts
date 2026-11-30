import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken, verifyRefreshToken } from "@/lib/auth/token";

const PROTECTED_PREFIXES = [
  "/home",
  "/notifications",
  "/profile",
  "/settings",
  "/moderation",
];

const AUTH_ROUTES = ["/login", "/signup-register"];

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const accessToken = request.cookies.get("access_token")?.value;
  const refreshToken = request.cookies.get("refresh_token")?.value;

  const accessPayload = accessToken
    ? await verifyAccessToken(accessToken)
    : null;
  const refreshPayload =
    !accessPayload && refreshToken
      ? await verifyRefreshToken(refreshToken)
      : null;

  const hasValidSession = Boolean(accessPayload || refreshPayload);

  // Redirect unauthenticated users away from protected pages
  if (isProtectedRoute(pathname) && !hasValidSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    const response = NextResponse.redirect(loginUrl);

    if (accessToken || refreshToken) {
      response.cookies.delete("access_token");
      response.cookies.delete("refresh_token");
    }

    return applySecurityHeaders(response);
  }

  // Redirect already-authenticated users away from login / signup
  if (isAuthRoute(pathname) && accessPayload) {
    return applySecurityHeaders(
      NextResponse.redirect(new URL("/home", request.url))
    );
  }

  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sw.js|manifest.webmanifest|offline.html|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
