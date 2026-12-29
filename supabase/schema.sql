-- NLEC Room Booking System: database schema
-- Run once in a NEW Supabase project: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Matches the code as of December 2026. Safe to re-run: existing tables and rows are kept.

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'pending',      -- pending | approved | rejected
  submitted_at TIMESTAMPTZ NOT NULL,
  room TEXT,
  calendar_id TEXT,
  title TEXT,
  description TEXT,
  start_time TIMESTAMPTZ,
  end_time TIMESTAMPTZ,
  guest_name TEXT,
  guest_email TEXT,
  guest_phone TEXT,
  approved_at TIMESTAMPTZ,
  google_event_id TEXT,
  rejected_at TIMESTAMPTZ,
  reject_reason TEXT,
  archived_at TIMESTAMPTZ                      -- NULL = active, set = removed from the admin list
);

CREATE TABLE IF NOT EXISTS admins (
  email TEXT PRIMARY KEY,
  added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- BCC copies of booking emails (Admin Panel -> Accounts). Added July 2026.
  receives_confirmation_email BOOLEAN DEFAULT TRUE,
  receives_booking_request_email BOOLEAN DEFAULT TRUE
);

-- Always exactly one row (id = 1).
CREATE TABLE IF NOT EXISTS access_codes (
  id INT PRIMARY KEY DEFAULT 1,
  guest_code TEXT NOT NULL,
  viewer_code TEXT NOT NULL
);

-- The app only uses the service_role key (server side), which bypasses Row Level
-- Security. Turning RLS on with no policies blocks the public anon/publishable key
-- from reading or changing anything, while the keep-alive ping can still run a
-- harmless query with it.
ALTER TABLE bookings     ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins       ENABLE ROW LEVEL SECURITY;
ALTER TABLE access_codes ENABLE ROW LEVEL SECURITY;

-- Starting access codes. CHANGE THESE before anyone else uses the environment
-- (Admin Panel -> Access Codes). Don't reuse the production codes on staging.
INSERT INTO access_codes (id, guest_code, viewer_code)
VALUES (1, 'change-me-guest', 'change-me-viewer')
ON CONFLICT (id) DO NOTHING;

-- Admins sign in with Microsoft (SSO) only, so list real @nlec.org.au addresses here.
INSERT INTO admins (email) VALUES
  ('fred.li@nlec.org.au'),
  ('fanny.liu@nlec.org.au'),
  ('tenie.leung@nlec.org.au')
ON CONFLICT (email) DO NOTHING;
