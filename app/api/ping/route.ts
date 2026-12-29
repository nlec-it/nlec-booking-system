import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// Called daily by Vercel cron (vercel.json) to keep Supabase free tier active.
// It's exempt from the login check in proxy.ts, so it's protected here instead:
// when CRON_SECRET is set, Vercel sends it as "Authorization: Bearer <secret>".
// If CRON_SECRET isn't set the ping stays open (it's a harmless one-row read),
// so deploying this before the variable exists doesn't break the keep-alive.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const { error } = await supabase.from("access_codes").select("id").eq("id", 1).single();
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
