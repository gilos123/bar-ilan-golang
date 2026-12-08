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
echo "Built $OUT for base $BASE"
ls -la "$OUT"
