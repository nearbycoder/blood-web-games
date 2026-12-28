#!/bin/sh
# Builds the WebAssembly module and the static site into dist/.
# Usage: scripts/build.sh [base_path] [origin]
# Set BLOOD_BIN to use a compiler that is not on PATH.
set -eu
cd "$(dirname "$0")/.."
blood="${BLOOD_BIN:-blood}"
if [ ! -f vendor/blood-web/js/blood-dom.min.js ]; then
  echo "blood-web is missing. Run: git submodule update --init" >&2
  exit 1
fi
mkdir -p target
"$blood" build play.root -o target/play.wasm --emit cdylib --target wasm32-unknown-unknown --opt "${OPT:-s}"
"$blood" build site.main -o target/site
rm -rf dist
./target/site dist "${1:-}" "${2:-http://localhost:4173}"
