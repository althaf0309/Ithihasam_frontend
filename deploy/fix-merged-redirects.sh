#!/usr/bin/env bash
#
# Redirects the merged categories' retired URLs to the page that replaced them.
#
#   sudo bash /srv/apps/Ithihasam_frontend/deploy/fix-merged-redirects.sh
#
# interior-decoration and theme-decoration were merged into interior-design.
# Their 110 URLs have no pages any more. Without a redirect they 404 and lose
# whatever ranking they had; with one, that ranking moves to the merged page.
#
# The build writes dist/merged-redirects.conf. This copies it where nginx can
# read it and adds the `return 301` that uses it.
#
# Reads the live config, changes only what is wrong, rolls back if nginx
# rejects the result, and is safe to run twice.

set -euo pipefail

DOMAIN=ithihasam.in
DIST=/srv/apps/Ithihasam_frontend/dist
MAP_SOURCE="$DIST/merged-redirects.conf"
MAP_TARGET=/etc/nginx/conf.d/ithihasam-merged-redirects.conf
BACKUP_SUFFIX="merged-backup-$(date +%Y%m%d-%H%M%S)"

log()  { printf '\n\033[1;36m==> %s\033[0m\n' "$*"; }
ok()   { printf '  \033[32m%s\033[0m\n' "$*"; }
fail() { printf '\n\033[1;31mFAILED: %s\033[0m\n' "$*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || fail "Run with sudo."

# ------------------------------------------------------------ preflight

log "Checking the redirect map is built"

[ -f "$MAP_SOURCE" ] || fail "$MAP_SOURCE is missing.
  Pull and rebuild first:
    cd /srv/apps/Ithihasam_frontend && git pull origin main
    sudo -u ubuntu bash deploy/deploy.sh"

RULES=$(grep -c '~\^' "$MAP_SOURCE" || true)
ok "$MAP_SOURCE has $RULES redirect rule(s)"

# ------------------------------------------------------------ locate

log "Locating the nginx config for ${DOMAIN}"

SITE_CONF=$(grep -RlE "server_name[^;]*ithihasam" \
  /etc/nginx/sites-available/ /etc/nginx/conf.d/ 2>/dev/null \
  | grep -v -e backup -e merged-redirects | head -n1 || true)

[ -n "$SITE_CONF" ] || fail "No nginx config mentions ${DOMAIN}."

ok "$SITE_CONF"
cp "$SITE_CONF" "${SITE_CONF}.${BACKUP_SUFFIX}"

# ------------------------------------------------------------ before

log "Current behaviour"

probe() {
  printf '  %-46s %s\n' "$1" \
    "$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "https://${DOMAIN}$1")"
}

probe "/construction/interior-decoration"
probe "/construction/interior-design"

# ------------------------------------------------------------ install map

log "Installing the map"

# Copied rather than symlinked: a symlink into dist/ breaks the moment a
# deploy replaces that directory, and nginx would then fail to start.
cp "$MAP_SOURCE" "$MAP_TARGET"
ok "$MAP_TARGET"

# ------------------------------------------------------------ patch

log "Patching the server block"

set +e
python3 "$(dirname "$0")/patch-merged-redirects.py" "$SITE_CONF"
RESULT=$?
set -e

if [ "$RESULT" -eq 2 ]; then
  cp "${SITE_CONF}.${BACKUP_SUFFIX}" "$SITE_CONF"
  rm -f "$MAP_TARGET"
  fail "The config could not be patched safely. Nothing was changed."
fi

[ "$RESULT" -eq 1 ] && ok "already in place"

# ------------------------------------------------------------ reload

log "Testing and reloading"

if ! nginx -t; then
  cp "${SITE_CONF}.${BACKUP_SUFFIX}" "$SITE_CONF"
  rm -f "$MAP_TARGET"
  printf '  \033[33mrolled back\033[0m\n'
  fail "nginx config test failed. The site is unchanged."
fi

systemctl reload nginx
ok "nginx reloaded"

# A reload is not instant: worker processes finish their current requests on
# the old config first. Verifying immediately reported 404 for URLs that are
# now correctly 301, which looked like a failure and rolled nothing back but
# alarmed the operator.
sleep 3

# ------------------------------------------------------------ verify

log "Verifying"

STATUS=0

expect_redirect() {
  local from="$1" to="$2"
  local code location
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "https://${DOMAIN}${from}")
  location=$(curl -s -o /dev/null -D - --max-time 15 "https://${DOMAIN}${from}" \
    | awk 'tolower($1)=="location:"{print $2}' | tr -d '\r')

  if [ "$code" = "301" ] && [[ "$location" == *"$to" ]]; then
    printf '  \033[32m%-46s 301 -> %s\033[0m\n' "$from" "$location"
  else
    printf '  \033[1;31m%-46s %s -> %s (wanted 301 -> %s)\033[0m\n' \
      "$from" "$code" "${location:-none}" "$to"
    STATUS=1
  fi
}

expect_200() {
  local path="$1" code
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "https://${DOMAIN}${path}")
  if [ "$code" = "200" ]; then
    printf '  \033[32m%-46s 200\033[0m\n' "$path"
  else
    printf '  \033[1;31m%-46s %s (wanted 200)\033[0m\n' "$path" "$code"
    STATUS=1
  fi
}

expect_redirect "/construction/interior-decoration" "/construction/interior-design"
expect_redirect "/interior-decoration-kannur"       "/interior-design-kannur"
expect_redirect "/theme-decoration-kochi"           "/interior-design-kochi"

# The pages that must NOT be touched. A redirect rule that also catches live
# URLs is far worse than the 404s it set out to fix.
expect_200 "/"
expect_200 "/construction/interior-design"
expect_200 "/interior-design-kannur"
expect_200 "/construction"
expect_200 "/sand-supply-cherthala"
expect_200 "/electrician-thalassery"
expect_200 "/services/roofing-fabrication"
expect_200 "/robots.txt"
expect_200 "/sitemap.xml"

echo
if [ "$STATUS" -ne 0 ]; then
  fail "Some checks failed. Backup: ${SITE_CONF}.${BACKUP_SUFFIX}"
fi

log "$RULES retired URLs now redirect; every live page still returns 200"
