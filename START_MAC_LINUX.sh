#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
URL="http://localhost:8765/video_tanah_kosong/"

if command -v node >/dev/null 2>&1; then
  (sleep 1 && (open "$URL" 2>/dev/null || xdg-open "$URL" 2>/dev/null || true)) &
  exec node local_server.js
elif command -v python3 >/dev/null 2>&1; then
  (sleep 1 && (open "$URL" 2>/dev/null || xdg-open "$URL" 2>/dev/null || true)) &
  exec python3 -m http.server 8765 --bind 127.0.0.1
else
  echo "Install Node.js (https://nodejs.org/) atau Python 3 terlebih dahulu."
  exit 1
fi
