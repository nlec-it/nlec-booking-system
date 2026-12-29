// Adds made-up bookings to a STAGING database for testing and help-guide screenshots.
// All names, emails (example.com) and phone numbers (0400 000 xxx) are fake.
//
// Usage (macOS/Linux, from the repo root, reads .env.local):
//   CONFIRM_HOST=<your-staging-ref>.supabase.co node scripts/seed-test-data.mjs
//
// CONFIRM_HOST must match the host in SUPABASE_URL, so it can't be run against
// production by accident. Re-running replaces the previous test rows (ids "test-...").
import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split("\n")
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^"|"$/g, "")]),
);

const url = env.SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY;
const host = url ? new URL(url).host : "";
if (!url || !key) throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing in .env.local");
if (process.env.CONFIRM_HOST !== host) {
  console.error(`Refusing to run. This would write to ${host}.\nIf that is STAGING, run again with CONFIRM_HOST=${host}`);
  process.exit(1);
}

// Room rows on the schedule are keyed by Google Calendar ID.
const rooms = (env.CALENDAR_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
if (rooms.length === 0) throw new Error("CALENDAR_IDS missing in .env.local");
const room = (i) => rooms[i % rooms.length];

const day = (offsetDays, hour) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, 0, 0, 0); // local time on this Mac (Melbourne)
  return d.toISOString();
};
const ago = (hours) => new Date(Date.now() - hours * 3600_000).toISOString();

const rows = [
  { id: "test-001", status: "pending",  submitted_at: ago(2),  calendar_id: room(0), title: "Youth band practice", description: "Need the sound desk", start_time: day(1, 18), end_time: day(1, 20), guest_name: "Sam Example",  guest_email: "sam@example.com",    guest_phone: "0400 000 001" },
  { id: "test-002", status: "pending",  submitted_at: ago(26), calendar_id: room(1), title: "Bible study group",   description: null,                  start_time: day(2, 10), end_time: day(2, 12), guest_name: "Alex Sample",  guest_email: "alex@example.com",   guest_phone: "0400 000 002" },
  { id: "test-003", status: "approved", submitted_at: ago(72), calendar_id: room(0), title: "Choir rehearsal",     description: null,                  start_time: day(3, 19), end_time: day(3, 21), guest_name: "Jordan Test",  guest_email: "jordan@example.com", guest_phone: "0400 000 003", approved_at: ago(48) },
  { id: "test-004", status: "rejected", submitted_at: ago(96), calendar_id: room(2), title: "Birthday party",      description: "Private event",       start_time: day(4, 13), end_time: day(4, 17), guest_name: "Casey Demo",   guest_email: "casey@example.com",  guest_phone: "0400 000 004", rejected_at: ago(72), reject_reason: "Room not available for private events" },
].map((r) => ({ approved_at: null, rejected_at: null, reject_reason: null, ...r }));

const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };

let res = await fetch(`${url}/rest/v1/bookings?id=like.test-*`, { method: "DELETE", headers });
if (!res.ok) throw new Error(`Delete old test rows failed: ${res.status} ${await res.text()}`);

res = await fetch(`${url}/rest/v1/bookings`, { method: "POST", headers, body: JSON.stringify(rows) });
if (!res.ok) throw new Error(`Insert failed: ${res.status} ${await res.text()}`);

console.log(`Added ${rows.length} test bookings to ${host} (2 pending, 1 approved, 1 rejected).`);
