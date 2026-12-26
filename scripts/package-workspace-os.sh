#!/usr/bin/env bash
set -euo pipefail
SRC="${1:-.}"
OUT="${2:-./dist/kasturi-workspace-os.zip}"
mkdir -p "$(dirname "$OUT")"
rm -f "$OUT"
(
  cd "$SRC"
  zip -r -q "$OUT" . \
    -x ".git/*" ".git" ".trash/*" ".trash" ".obsidian/workspace*.json" "*.bak" "*.kasturi.bak" "*.DS_Store"
)
ls -lh "$OUT"
