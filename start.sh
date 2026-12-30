#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

if ! command -v python3 >/dev/null 2>&1; then
  echo "[ERROR] Python 3 belum terpasang. Unduh di https://www.python.org/downloads/"
  exit 1
fi

if ! python3 -c "import flask, reportlab, docx, PIL" >/dev/null 2>&1; then
  echo "Memasang paket yang dibutuhkan (hanya sekali saat pertama kali)..."
  python3 -m pip install -r requirements.txt
fi

if command -v lsof >/dev/null 2>&1; then
  lsof -ti:8788 | xargs kill -9 2>/dev/null || true
fi

echo "Menjalankan ATS CV Builder di http://127.0.0.1:8788 ..."
python3 app.py
