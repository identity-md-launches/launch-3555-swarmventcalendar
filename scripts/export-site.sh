#!/usr/bin/env sh
# Rebuild the hosted export: dist/ is an exact copy of web/ (the site has no build step).
# Usage, from the repository root: sh scripts/export-site.sh
set -eu
cd "$(dirname "$0")/.."
[ -f web/index.html ] || { echo "web/index.html is missing" >&2; exit 1; }
rm -rf dist
cp -R web dist
node scripts/verify-site.mjs
