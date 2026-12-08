#!/usr/bin/env bash
# Builds the static GitHub Pages version of Gopher Quest into dist-pages/.
# Player code runs in the browser (yaegi compiled to WebAssembly), so no Go
# server is needed. Usage: scripts/build-pages.sh [base-path]
set -euo pipefail
cd "$(dirname "$0")/.."

BASE="${1:-/bar-ilan-golang/}"
OUT="dist-pages"

(cd web && npm ci --no-audit --no-fund && VITE_RUNNER=wasm npx vite build --base "$BASE" --outDir "../$OUT" --emptyOutDir)

go run ./cmd/genlevels -o "$OUT/levels.json"
GOOS=js GOARCH=wasm go build -trimpath -ldflags="-s -w" -o "$OUT/gq.wasm" ./cmd/gqwasm

WASM_EXEC="$(go env GOROOT)/lib/wasm/wasm_exec.js"
[ -f "$WASM_EXEC" ] || WASM_EXEC="$(go env GOROOT)/misc/wasm/wasm_exec.js"
cp "$WASM_EXEC" "$OUT/wasm_exec.js"
# Tell the worker the real runner size so its download progress bar is accurate.
{ echo "self.GQ_WASM_BYTES = $(wc -c < "$OUT/gq.wasm");"; cat web/pages/gq-worker.js; } > "$OUT/gq-worker.js"
touch "$OUT/.nojekyll"

# Service worker: caches every file of the site for fast return visits and
# offline play. The version is a hash of all files, so each deploy gets a fresh cache.
FILES="$(cd "$OUT" && find . -type f ! -name sw.js ! -name .nojekyll | sed 's|^\./||' | sort)"
VERSION="$(cd "$OUT" && echo "$FILES" | xargs sha256sum | sha256sum | cut -c1-12)"
LIST="$(echo "$FILES" | sed 's/.*/"&"/' | paste -sd, -)"
sed -e "s/__VERSION__/$VERSION/" -e "s|__FILES__|[\"./\",$LIST]|" web/pages/sw.js > "$OUT/sw.js"
echo "Built $OUT for base $BASE"
ls -la "$OUT"
