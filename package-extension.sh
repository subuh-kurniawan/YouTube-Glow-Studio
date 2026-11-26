#!/usr/bin/env bash
# ========================================================
#  YouTube Glow Studio - Automated Web Store Release Packager
#  Developed by EduVis @kurniawansubuh
# ========================================================

set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

echo "✨ [1/5] Memeriksa integritas manifest.json..."
if [ ! -f "manifest.json" ]; then
  echo "❌ Error: manifest.json tidak ditemukan!"
  exit 1
fi

VERSION=$(python3 -c "import json; f=open('manifest.json'); print(json.load(f).get('version', 'unknown')); f.close()")
NAME=$(python3 -c "import json; f=open('manifest.json'); print(json.load(f).get('name', 'YouTube Glow Studio')); f.close()")

echo "📦 Target: $NAME (v$VERSION)"

echo "🔍 [2/5] Validasi sintaks JavaScript..."
node -c scripts/background.js scripts/options.js scripts/content.js scripts/content-main.js scripts/live-chat.js scripts/injected.js
echo "✅ Seluruh file script valid tanpa error sintaks."

echo "🧹 [3/5] Membersihkan cache dan file temporary (.DS_Store)..."
find . -name ".DS_Store" -type f -delete 2>/dev/null || true

echo "📦 [4/5] Mengemas ekstensi untuk Chrome Web Store..."
mkdir -p dist
OUTPUT_ZIP="dist/youtube-glow-studio-v${VERSION}.zip"
rm -f "$OUTPUT_ZIP"

# Zip required files for production
zip -r "$OUTPUT_ZIP" \
  manifest.json \
  options.html \
  scripts/ \
  styles/ \
  images/ \
  -x "*.DS_Store" -x "*.git*" -x "dist/*" > /dev/null

ZIP_SIZE=$(ls -lh "$OUTPUT_ZIP" | awk '{print $5}')

echo "✅ [5/5] Paket rilis berhasil dibuat!"
echo "========================================================"
echo "🎉 File Rilis: $OUTPUT_ZIP"
echo "📏 Ukuran File: $ZIP_SIZE"
echo "🚀 Siap diunggah ke: https://chrome.google.com/webstore/devconsole"
echo "========================================================"
