#!/usr/bin/env python3
"""Makes nginx return a real 404 for URLs that do not exist.

Called by fix-404.sh.

The SPA fallback (`try_files ... /index.html`) answered every unknown URL with
HTTP 200 and the React shell, which then rendered its not-found screen. A
crawler reads only the status line, so Search Console counted these as soft
404s and kept recrawling pages that were never there.

Every real route on this site is prerendered, so the fallback is not needed:
an unmatched path is genuinely missing.

Exit codes:
    0  the file was changed
    1  nothing needed changing
    2  the config could not be parsed safely; the file was not touched
"""

import re
import sys


def main():
    path = sys.argv[1]

    with open(path, encoding="utf-8") as handle:
        conf = handle.read()

    original = conf
    changes = []

    # The SPA fallback. The live config and the example in this repo differ
    # by an optional `$uri/` term, so both are matched rather than only the
    # shape that happened to be written down.
    fallback = re.compile(
        r"(try_files\s+\$uri\s+\$uri/index\.html\s+(?:\$uri/\s+)?)/index\.html\s*;"
    )

    if not fallback.search(conf):
        if re.search(r"try_files\s+\$uri\s+\$uri/index\.html\s+(?:\$uri/\s+)?=404", conf):
            print("  SPA fallback already returns 404")
        else:
            # Do not guess at an unfamiliar shape: a wrong edit here takes the
            # whole site down.
            print("  ! could not find the expected try_files line; not touching the file")
            print("  ! show me: grep -n 'try_files' " + path)
            return 2
    else:
        conf = fallback.sub(r"\1=404;", conf)
        changes.append("unknown URLs now return 404 instead of the React shell with HTTP 200")

    # The error page itself, added once.
    if "error_page 404 /404.html" not in conf:
        # Place it inside the server block that holds the site root, just
        # before its closing brace.
        placed = re.search(
            r"try_files\s+\$uri\s+\$uri/index\.html\s+(?:\$uri/\s+)?=404\s*;", conf
        )
        anchor = placed.end() if placed else -1
        if anchor == -1:
            print("  ! no place to add error_page; left as is")
            return 2

        close = conf.find("\n}", anchor)
        if close == -1:
            print("  ! could not find the end of the server block; left as is")
            return 2

        block = (
            "\n\n    # The prerendered 404 page, served with a real 404 status so the\n"
            "    # code and the page agree. It carries noindex.\n"
            "    error_page 404 /404.html;\n\n"
            "    location = /404.html {\n"
            "        internal;\n"
            "    }\n"
        )
        conf = conf[:close] + block + conf[close:]
        changes.append("added error_page 404 /404.html")

    if conf == original:
        print("  no changes needed")
        return 1

    with open(path, "w", encoding="utf-8") as handle:
        handle.write(conf)

    for change in changes:
        print(f"  {change}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
