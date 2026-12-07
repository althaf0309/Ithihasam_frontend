#!/usr/bin/env bash
#
# Makes unknown URLs return a real HTTP 404 instead of 200.
#
#   sudo bash /srv/apps/Ithihasam_frontend/deploy/fix-404.sh
#
# The SPA fallback answered every unknown URL with HTTP 200 and the React
# shell, which then rendered its not-found screen. A crawler reads only the
# status line, so Search Console counted these as soft 404s and kept
# recrawling pages that were never there.
#
# Every real route on this site is prerendered, so the fallback is not needed.
#
# Reads the live config and changes only what is wrong, with a rollback if
# nginx rejects the result. Running it twice is safe.

set -euo pipefail

DOMAIN=ithihasam.in
BACKUP_SUFFIX="404-backup-$(date +%Y%m%d-%H%M%S)"

log()  { printf '\n\033[1;36m==> %s\033[0m\n' "$*"; }
ok()   { printf '  \033[32m%s\033[0m\n' "$*"; }
fail() { printf '\n\033[1;31mFAILED: %s\033[0m\n' "$*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || fail "Run with sudo."

# ------------------------------------------------------------ preflight

log "Checking the 404 page is deployed"

DIST=/srv/apps/Ithihasam_frontend/dist
[ -f "$DIST/404.html" ] || fail "$DIST/404.html is missing.
  Pull and rebuild first:
    cd /srv/apps/Ithihasam_frontend && git pull origin main
    sudo -u ubuntu bash deploy/deploy.sh"

ok "$DIST/404.html present"

# ------------------------------------------------------------ locate

log "Locating the nginx config for ${DOMAIN}"

SITE_CONF=$(grep -RlE "server_name[^;]*ithihasam" \
  /etc/nginx/sites-available/ /etc/nginx/conf.d/ 2>/dev/null \
  | grep -v backup | head -n1 || true)

[ -n "$SITE_CONF" ] || fail "No nginx config mentions ${DOMAIN}."

ok "$SITE_CONF"
cp "$SITE_CONF" "${SITE_CONF}.${BACKUP_SUFFIX}"

# ------------------------------------------------------------ before

log "Current behaviour"

probe() {
  printf '  %-40s %s\n' "$1" \
    "$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "https://${DOMAIN}$1")"
}

probe "/this-page-does-not-exist"
probe "/construction"

# ------------------------------------------------------------ patch

log "Patching"

set +e
python3 "$(dirname "$0")/patch-404.py" "$SITE_CONF"
RESULT=$?
set -e

if [ "$RESULT" -eq 2 ]; then
  rm -f "${SITE_CONF}.${BACKUP_SUFFIX}"
  fail "The config could not be patched safely. Nothing was changed."
fi

if [ "$RESULT" -eq 1 ]; then
  ok "already correct"
  rm -f "${SITE_CONF}.${BACKUP_SUFFIX}"
fi

# ------------------------------------------------------------ reload

log "Testing and reloading"

if ! nginx -t; then
  if [ -f "${SITE_CONF}.${BACKUP_SUFFIX}" ]; then
    cp "${SITE_CONF}.${BACKUP_SUFFIX}" "$SITE_CONF"
    printf '  \033[33mrolled back\033[0m\n'
  fi
  fail "nginx config test failed. The site is unchanged."
fi

systemctl reload nginx
ok "nginx reloaded"

# ------------------------------------------------------------ verify

log "Verifying"

STATUS=0

expect() {
  local path="$1" want="$2"
  local got
  got=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "https://${DOMAIN}${path}")
  if [ "$got" = "$want" ]; then
    printf '  \033[32m%-40s %s\033[0m\n' "$path" "$got"
  else
    printf '  \033[1;31m%-40s %s (wanted %s)\033[0m\n' "$path" "$got" "$want"
    STATUS=1
  fi
}

# Missing pages must now say so.
expect "/this-page-does-not-exist" 404
expect "/rentals/kochi/nonexistent" 404

# Real pages must be untouched. This is the check that matters: a 404 rule
# that also breaks working pages is far worse than the soft 404s.
expect "/" 200
expect "/construction" 200
expect "/sand-supply-cherthala" 200
expect "/services/roofing-fabrication" 200
expect "/rentals/kozhikode" 200
expect "/locations/thalassery" 200
expect "/robots.txt" 200
expect "/sitemap.xml" 200

# The 404 body should be the real page, not an nginx default.
if curl -s --max-time 15 "https://${DOMAIN}/nope-not-here" | grep -q "does not exist"; then
  ok "the 404 page itself is served, not nginx's default"
else
  printf '  \033[33mthe 404 status is right but the body may be nginx default\033[0m\n'
fi

echo
if [ "$STATUS" -ne 0 ]; then
  fail "Some checks failed. Backup: ${SITE_CONF}.${BACKUP_SUFFIX}"
fi

log "Unknown URLs now return 404; every real page still returns 200"
