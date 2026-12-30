#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

if ! command -v python3 >/dev/null 2>&1; then
  echo "[INFO] Python 3.10+ belum terpasang. Unduh di https://www.python.org/downloads/"
  exit 1
fi

if [ ! -x ".venv/bin/python" ]; then
  echo "Menyiapkan lingkungan lokal terisolasi (.venv)..."
  python3 -m venv .venv
fi

if ! .venv/bin/python -c "import flask, reportlab, docx, PIL" >/dev/null 2>&1; then
  echo "Memasang paket lokal di dalam folder aplikasi (hanya sekali)..."
  .venv/bin/python -m pip install --no-cache-dir --disable-pip-version-check -r requirements.txt
fi

echo "[INFO] Penggunaan aplikasi ini tunduk pada LICENSE (GNU AGPLv3) dan PRIVACY.md (AS-IS / tanpa garansi)."
echo "Menjalankan ATS CV Builder secara lokal (127.0.0.1)..."
.venv/bin/python app.py
