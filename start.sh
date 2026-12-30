#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later | Copyright (C) 2026 rfsyhmmm
set -e
cd -- "$(dirname -- "$0")"

if [ ! -f "app.py" ]; then
  echo "[ERROR] app.py not found in this directory."
  exit 1
fi

if ! command -v python3 >/dev/null 2>&1 || ! python3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 10) else 1)" >/dev/null 2>&1; then
  echo "[INFO] Python 3.10+ belum terpasang. Unduh di https://www.python.org/downloads/"
  exit 1
fi

if [ ! -x ".venv/bin/python" ] || ! .venv/bin/python -m pip --version >/dev/null 2>&1; then
  rm -rf "./.venv"
  echo "[1/3] Menyiapkan lingkungan lokal terisolasi (.venv)..."
  if ! python3 -m venv .venv; then
    echo "[ERROR] Gagal membuat .venv. Pada Debian/Ubuntu/Mint jalankan: sudo apt install python3-venv"
    exit 1
  fi
fi

if ! .venv/bin/python -c "import flask, reportlab, docx, PIL" >/dev/null 2>&1; then
  echo "[2/3] Memasang paket lokal di dalam folder aplikasi (hanya sekali, butuh 1-2 menit)..."
  .venv/bin/python -m pip install --no-cache-dir --disable-pip-version-check -r requirements.txt
fi

echo "[3/3] Menjalankan ATS CV Builder secara lokal (127.0.0.1)..."
echo "[INFO] Lisensi: GNU AGPLv3 (lihat LICENSE) - Privasi & Penafian: lihat PRIVACY.md (AS-IS / tanpa garansi)."
.venv/bin/python app.py
