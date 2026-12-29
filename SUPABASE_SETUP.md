# Supabase Setup

Two Supabase projects (free tier, region **ap-southeast-2 / Sydney**):

| Project | Used by |
|---|---|
| `nlec-booking-production` | Vercel **Production** (`main`, booking.nlec.org.au) |
| `nlec-booking-staging` | Vercel **Preview** (`develop`) and local dev (`.env.local`) |

> Free projects **pause after 7 days without activity** and can only be restored for 90 days. A paused project also drops out of DNS, so the app fails with `fetch failed` / `Could not resolve host` (staging sat paused like this for months in 2026). Both projects must be on the NAS keep-alive (below).

## Create a project

1. Supabase dashboard → **New project** → name as above, region **Sydney**, free plan. Save the database password in the password manager.
2. **SQL Editor → New query**, paste the whole of [`supabase/schema.sql`](supabase/schema.sql), **Run**. It creates the tables, turns on Row Level Security and adds starting access codes and admins.
3. Change the starting access codes after the first admin login (**Admin Panel → Access Codes**). Use different codes from production.

## Credentials

**Project Settings → API Keys:**

| Value | Goes to | Notes |
|---|---|---|
| Project URL | `SUPABASE_URL` | `https://<ref>.supabase.co` |
| `service_role` / secret key | `SUPABASE_SERVICE_ROLE_KEY` | Server-side only. Bypasses RLS. Never in the browser, the NAS or chat. |
| `anon` / publishable key | NAS keep-alive config only | The app doesn't use it. RLS blocks it from all data. |

Put them in:
- **Staging:** `.env.local` (local dev) and Vercel → Settings → Environment Variables → **Preview**.
- **Production:** Vercel → **Production** only.

Then redeploy the matching Vercel deployment so it picks up the new values.

## Test data (staging only)

[`scripts/seed-test-data.mjs`](scripts/seed-test-data.mjs) adds four made-up bookings (pending, approved, rejected) using the rooms in `CALENDAR_IDS`. It reads `.env.local` and refuses to run unless you confirm the host:

```bash
# macOS, from the repo root
CONFIRM_HOST=<staging-ref>.supabase.co node scripts/seed-test-data.mjs
```

## Keep-alive (NAS)

[`scripts/supabase-keepalive.sh`](scripts/supabase-keepalive.sh) runs daily on the NLEC NAS and pings both projects. Setup is in the script header. Its config holds the anon keys and stays on the NAS (`scripts/supabase-keepalive.conf` is gitignored).

The Vercel cron (`/api/ping`, daily) also pings production as a second line.
