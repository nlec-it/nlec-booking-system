import { NextRequest, NextResponse } from "next/server";
import { ROLE_COOKIE, verifyRole } from "@/lib/role";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public paths — accessible without auth
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/auth") ||
    // Vercel cron calls this with no login cookie. Without this exemption it
    // was redirected to /login and never reached Supabase, so the keep-alive
    // did nothing. The route checks CRON_SECRET itself.
    pathname === "/api/ping" ||
    // Help guides are public so people can read them before signing in.
    pathname === "/help" ||
    pathname.startsWith("/help/")
  ) {
    return NextResponse.next();
  }

  // Signed cookie only: a hand-made or expired value is treated as not logged in.
  if (!verifyRole(request.cookies.get(ROLE_COOKIE)?.value)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|nlec-.*\\.png).*)"],
};
