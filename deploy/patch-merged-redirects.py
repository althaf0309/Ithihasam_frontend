#!/usr/bin/env python3
"""Wires the merged-category 301 redirects into nginx.

Called by fix-merged-redirects.sh.

The build writes dist/merged-redirects.conf, an nginx `map` of every retired
category URL to the page that replaced it. A `map` is only valid inside the
`http` block, so it is included from nginx.conf rather than from the site
file; the `return 301` that uses it goes in the server block.

Exit codes:
    0  the file was changed
    1  nothing needed changing
    2  the config could not be patched safely; nothing was touched
"""

import re
import sys

INCLUDE_LINE = "    include /etc/nginx/conf.d/ithihasam-merged-redirects.conf;"

REDIRECT_BLOCK = """
    # Categories merged into another: these URLs no longer have pages, and
    # the 301 carries them, and whatever ranking they earned, onto the page
    # that replaced them. The map itself is in the http block, since that is
    # the only place nginx accepts one.
    if ($merged_redirect) {
        return 301 $merged_redirect;
    }
"""


def patch_http(path: str) -> int:
    """Adds the include to nginx.conf's http block."""
    with open(path, encoding="utf-8") as handle:
        conf = handle.read()

    if "ithihasam-merged-redirects.conf" in conf:
        print("  nginx.conf already includes the map")
        return 1

    # Place it beside the other conf.d include, which every stock nginx.conf
    # has inside http {}.
    anchor = re.search(r"^\s*include\s+/etc/nginx/conf\.d/\*\.conf\s*;\s*$", conf, re.M)
    if not anchor:
        print("  ! no conf.d include found in nginx.conf; not touching it")
        return 2

    # A wildcard conf.d include already picks the file up, so nothing to add.
    print("  nginx.conf includes /etc/nginx/conf.d/*.conf, which covers the map")
    return 1


def patch_site(path: str) -> int:
    """Adds the redirect to the site's server block."""
    with open(path, encoding="utf-8") as handle:
        conf = handle.read()

    if "$merged_redirect" in conf:
        print("  site config already has the redirect")
        return 1

    # Put it immediately before the location / block that serves the site, so
    # it runs before try_files decides the URL is missing.
    anchor = re.search(r"\n(\s*)location\s+/\s*\{", conf)
    if not anchor:
        print("  ! no `location /` block found; not touching the file")
        print("  ! show me: grep -n 'location' " + path)
        return 2

    at = anchor.start()
    conf = conf[:at] + "\n" + REDIRECT_BLOCK + conf[at:]

    with open(path, "w", encoding="utf-8") as handle:
        handle.write(conf)

    print("  added the 301 to the server block")
    return 0


def main() -> int:
    site = sys.argv[1]
    http = sys.argv[2] if len(sys.argv) > 2 else "/etc/nginx/nginx.conf"

    http_result = patch_http(http)
    if http_result == 2:
        return 2

    site_result = patch_site(site)
    if site_result == 2:
        return 2

    return 0 if site_result == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
