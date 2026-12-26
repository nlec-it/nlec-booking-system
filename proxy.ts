import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public paths — accessible without auth
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/auth") ||
    // Vercel cron calls this with no login cookie. Without this exemption it
    // was redirected to /login and never reached Supabase, so the keep-alive
    // did nothing. The route checks CRON_SECRET itself.
    pathname === "/api/ping"
  ) {
    return NextResponse.next();
  }

  const role = request.cookies.get("nlec_role")?.value;
  if (!role || !["admin", "viewer", "guest"].includes(role)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|nlec-.*\\.png).*)"],
};
