#!/bin/bash
#
# supabase-keepalive.sh - keep the booking system's free-tier Supabase projects awake
#
# Runs on the NLEC NAS as 'automation', daily, from DSM Task Scheduler ("Supabase keep-alive").
# Free Supabase projects pause after 7 days without activity and can only be restored for
# 90 days; that is how the old staging database was lost in 2026. The Vercel cron only
# covers production, so this pings BOTH projects straight from the NAS.
#
# Each ping is a tiny read through Supabase's REST API with the project's anon/publishable
# key. The tables have Row Level Security on with no policies (supabase/schema.sql), so that
# key can't see any data: the query returns [] but still counts as database activity.
#
# Config: supabase-keepalive.conf next to this script (chmod 600), see the .example file.
#   PROJECTS  - one "name|https://<ref>.supabase.co|<anon or publishable key>" per line
#   KUMA_PUSH - optional Uptime Kuma push URL (no query); gets up/down after each run, so a
#               push monitor with a ~25 h heartbeat alerts if this script stops running.
# Exit code: 0 = every project answered, 1 = at least one failed (DSM can email on this).

set -uo pipefail

DIR=$(cd "$(dirname "$0")" && pwd)
PROJECTS=""
KUMA_PUSH=""
[ -f "$DIR/supabase-keepalive.conf" ] && . "$DIR/supabase-keepalive.conf"

log() { echo "$(date '+%F %T') $*"; }

push() {   # push up|down MESSAGE
  [ -z "$KUMA_PUSH" ] && return 0
  curl -fsS -m 10 --retry 3 -o /dev/null -G --data-urlencode "status=$1" \
    --data-urlencode "msg=$2" "$KUMA_PUSH" || log "could not reach Uptime Kuma (wanted to push $1: $2)"
}

if [ -z "$PROJECTS" ]; then
  log "no PROJECTS in $DIR/supabase-keepalive.conf"
  push down "keep-alive not configured"
  exit 1
fi

failed=()
while IFS='|' read -r name url key; do
  [ -z "${name// }" ] && continue
  # Key goes in a header, never in the URL, so it doesn't end up in logs.
  code=$(curl -sS -m 20 --retry 2 -o /dev/null -w '%{http_code}' \
    -H "apikey: $key" "$url/rest/v1/access_codes?select=id&limit=1") || code="curl-error"
  if [ "$code" = "200" ]; then
    log "$name: ok"
  else
    # 540 = project paused (restore it in the dashboard); 401 = wrong key; curl-error/000 = gone or no network
    log "$name: FAILED (HTTP $code)"
    failed+=("$name ($code)")
  fi
done <<< "$PROJECTS"

if [ ${#failed[@]} -eq 0 ]; then
  push up "all projects ok"
  exit 0
fi
push down "failed: ${failed[*]}"
exit 1
