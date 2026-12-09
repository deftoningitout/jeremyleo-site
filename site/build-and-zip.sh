#!/bin/sh
# Build the site and make the Netlify upload zip. Run on the Linux side:
#   sh site/build-and-zip.sh
# It builds in a scratch folder outside OneDrive, so the ~200 packages in node_modules
# never sync. Output: site/dist (for serve.cmd) and ../site-upload-<date>.zip next to it.
set -e
SITE="$(cd "$(dirname "$0")" && pwd)"
WORK="$HOME/site-build"

node "$SITE/../check-before-upload.js" "$SITE"   # no phone number, no layout animation
node "$SITE/../check-before-upload.js" "$SITE/../demos"
# The JS check reads text files only, so read every published PDF (the CV) for a phone number too.
for f in "$SITE"/public/*.pdf; do
  [ -e "$f" ] || continue
  if pdftotext "$f" - | grep -Eq '(\+65[ -]?)?[689][0-9]{3}[ -]?[0-9]{4}'; then echo "Phone number in $f: do not upload"; exit 1; fi
done

mkdir -p "$WORK"
rm -rf "$WORK/src" "$WORK/public" "$WORK/dist"
cp -r "$SITE/src" "$SITE/public" "$SITE/package.json" "$SITE/package-lock.json" "$SITE/astro.config.mjs" "$WORK/"
# Demos published on the site (linked from Hire me). The files stay in demos/: one copy to edit.
mkdir -p "$WORK/public/demos" && cp -r "$SITE/../demos/cedarline" "$SITE/../demos/northbreeze" "$WORK/public/demos/"
cd "$WORK"
npm install --no-audit --no-fund
npx astro build

# shortcut: overwrites site/dist instead of clearing it (deleting may not be allowed there), so a
# page removed from the site lingers in the local preview only; the zip is built fresh below.
mkdir -p "$SITE/dist" && cp -r dist/. "$SITE/dist/"
ZIP="$SITE/../site-upload-$(date +%Y-%m-%d).zip"
rm -f site.zip && (cd dist && zip -qr -X "$WORK/site.zip" .)   # zip here: zipping straight into OneDrive fails
cp site.zip "$ZIP"
echo "Zip ready: $ZIP"
