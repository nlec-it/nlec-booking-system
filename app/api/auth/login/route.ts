import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { ROLE_COOKIE, ROLE_TTL_SECONDS, signRole, type Role } from "@/lib/role";

export async function POST(request: Request) {
  const { password } = await request.json();

  const { data } = await supabase
    .from("access_codes")
    .select("guest_code, viewer_code")
    .eq("id", 1)
    .single();

  const guestCode = data?.guest_code ?? "guest";
  const viewerCode = data?.viewer_code ?? "viewer";

  let role: Role | null = null;
  if (password === viewerCode) role = "viewer";
  else if (password === guestCode) role = "guest";

  if (!role) {
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }

  const response = NextResponse.json({ role });
  response.cookies.set(ROLE_COOKIE, signRole(role), {
    httpOnly: true, sameSite: "strict", path: "/", maxAge: ROLE_TTL_SECONDS,
  });
  response.cookies.set("nlec_role_pub", role, {
    httpOnly: false, sameSite: "strict", path: "/", maxAge: ROLE_TTL_SECONDS,
  });
  return response;
}
