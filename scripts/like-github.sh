# GitHub's own browser and fonts, for the shell that reads this:   . scripts/like-github.sh
#
# Why (2026-12-26): two pushes in a row passed every suite here and failed on GitHub, where Odelia's server waits for them.
# GitHub's machine tests in the Chromium that worker/filer's Playwright names, with Ubuntu's fonts: it stands each letter on
# whole pixels and draws Chinese in WenQuanYi. A newer browser with better fonts draws the same words narrower, and passes.
# The rule was written on 2026-12-12 (docs/FLOW-RUNS.md) and kept by hand; scripts/push.sh now keeps it.
#
# The first time, it gets that Chromium from Playwright and those fonts from Ubuntu (12 packages, unpacked and not installed)
# into a folder of their own: about 20 seconds and 1 GB. Then it points this shell there. Nothing else on the machine changes.
# Returns 1, and leaves the shell as it was, where either can't be had. Another folder: LIKE_GITHUB=/somewhere
_like_github() {
  local root at pw keep real f t conf
  root=$(git rev-parse --show-toplevel) || return 1; at=${LIKE_GITHUB:-/tmp/like-github}; pw=$root/worker/filer/node_modules/playwright-core
  for t in apt-get dpkg fc-match node; do command -v "$t" > /dev/null || { echo "like-github: no $t here" >&2; return 1; }; done
  [ -f "$pw/cli.js" ] || npm ci --prefix "$root/worker/filer" --silent > /dev/null 2>&1 || { echo "like-github: worker/filer's packages didn't install" >&2; return 1; }
  keep=${PLAYWRIGHT_BROWSERS_PATH:-/nowhere}/keep-sandbox-on
  mkdir -p "$at/browsers" "$at/deb" "$at/cache" || return 1
  # the browser: `install` does nothing when this version is there already
  PLAYWRIGHT_BROWSERS_PATH=$at/browsers PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD='' node "$pw/cli.js" install chromium > "$at/browser.log" 2>&1 || { echo "like-github: Playwright's Chromium can't be had here ($at/browser.log)" >&2; return 1; }
  # a machine that starts its own browsers inside a confinement (their sandbox on, its keys out of sight) starts this one there
  # too, also when a shell that already points here reads this again
  if [ -x "$keep" ]; then echo "$keep" > "$at/keep"; elif [ -f "$at/keep" ]; then keep=$(cat "$at/keep"); fi
  if [ -x "$keep" ]; then for f in "$at"/browsers/chromium*/chrome*linux*/{chrome,headless_shell,chrome-headless-shell}; do
    [ -f "$f" ] && [ ! -e "$f.real" ] || continue; real=$f.real; mv "$f" "$real"
    printf '#!/bin/sh\nexport CHROMIUM_CONFINE="${CHROMIUM_CONFINE:-hide-only}"\nexec "%s" "%s" "$@"\n' "$keep" "$real" > "$f"; chmod +x "$f"
  done; fi
  # the fonts: what `playwright install --with-deps` adds on GitHub, and what is on its machine before that
  if [ ! -f "$at/fonts.conf" ]; then
    # a machine whose list of packages is older than Ubuntu's shelves asks for a version that is gone ("Can't find a source to
    # download version"): on 2027-01-01 that was read as "no fonts here" and two walks ran on this machine's. The list is
    # read again once, where this user may, before giving up
    f="fonts-ipafont-gothic fonts-freefont-ttf fonts-tlwg-loma-otf fonts-unifont fonts-wqy-zenhei fonts-liberation fonts-noto-color-emoji fonts-dejavu-core fonts-dejavu-mono fonts-droid-fallback fonts-lato fonts-urw-base35"
    (cd "$at/deb" && apt-get download $f) > "$at/fonts.log" 2>&1 || { apt-get update >> "$at/fonts.log" 2>&1 && (cd "$at/deb" && apt-get download $f) >> "$at/fonts.log" 2>&1; } \
      || { echo "like-github: Ubuntu's fonts can't be had here ($at/fonts.log)" >&2; return 1; }
    for f in "$at"/deb/*.deb; do dpkg -x "$f" "$at/fonts" 2> /dev/null; done
    conf=$at/conf.d; mkdir -p "$conf"
    # how a letter is drawn and which font answers for which: fontconfig's own rules, then these packages', and none of this machine's
    for f in $(dpkg -L fontconfig-config | grep '^/etc/fonts/conf.d/.*conf$'); do cp -L "$f" "$conf/"; done
    for f in "$at"/fonts/etc/fonts/conf.d/*.conf; do [ -f "$f" ] && head -c 5 "$f" | grep -q '<' && cp "$f" "$conf/"; done
    printf '<?xml version="1.0"?>\n<!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd">\n<fontconfig><dir>%s/fonts/usr/share/fonts</dir><include>%s</include><cachedir>%s/cache</cachedir></fontconfig>\n' "$at" "$conf" "$at" > "$at/fonts.new"
    FONTCONFIG_FILE=$at/fonts.new fc-match 'sans-serif:lang=zh-cn' | grep -q 'WenQuanYi' || { echo "like-github: the fonts are there and don't answer as GitHub's do" >&2; return 1; }
    mv "$at/fonts.new" "$at/fonts.conf"
  fi
  unset CHROMIUM_PATH FILER_CHROMIUM
  export PLAYWRIGHT_BROWSERS_PATH=$at/browsers FONTCONFIG_FILE=$at/fonts.conf
}
_like_github
