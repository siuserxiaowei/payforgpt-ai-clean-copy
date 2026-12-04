#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
VERSION="$(node -p "require('${ROOT_DIR}/manifest.json').version")"
OUT_DIR="${ROOT_DIR}/dist"
OUT_ZIP="${OUT_DIR}/payforgpt-ai-clean-copy-v${VERSION}.zip"

mkdir -p "${OUT_DIR}"
rm -f "${OUT_ZIP}"

cd "${ROOT_DIR}"
zip -r -X "${OUT_ZIP}" \
  manifest.json \
  _locales/ \
  popup.html \
  popup.css \
  popup.js \
  lib/cleaner.js \
  content/inject.js \
  content/inject.css \
  icons/icon-16.png \
  icons/icon-32.png \
  icons/icon-48.png \
  icons/icon-128.png \
  -x "*.DS_Store" "*__MACOSX*"

echo "Built: ${OUT_ZIP}"
unzip -l "${OUT_ZIP}"
