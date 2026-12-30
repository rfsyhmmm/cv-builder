@echo off
REM SPDX-License-Identifier: AGPL-3.0-or-later | Copyright (C) 2026 rfsyhmmm
setlocal
set "PYTHONUTF8=1"

pushd "%~dp0" >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Gagal masuk ke folder aplikasi.
    pause
    exit /b 1
)

if not exist "app.py" (
    echo [ERROR] File app.py tidak ditemukan di folder ini.
    popd
    pause
    exit /b 1
)

set "PY_CMD="
py -3 -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 10) else 1)" >nul 2>&1
if not errorlevel 1 set "PY_CMD=py -3"

if not defined PY_CMD (
    python -c "import sys; raise SystemExit(0 if sys.version_info >= (3, 10) else 1)" >nul 2>&1
    if not errorlevel 1 set "PY_CMD=python"
)

if not defined PY_CMD (
    echo [INFO] Python 3.10+ belum terpasang atau belum aktif di komputer ini.
    echo Silakan unduh di: https://www.python.org/downloads/
    echo Pastikan centang "Add python.exe to PATH" saat instalasi.
    popd
    pause
    exit /b 1
)

set "NEED_VENV=0"
if not exist ".venv\Scripts\python.exe" set "NEED_VENV=1"
if "%NEED_VENV%"=="0" (
    ".venv\Scripts\python.exe" -m pip --version >nul 2>&1
    if errorlevel 1 set "NEED_VENV=1"
)

if "%NEED_VENV%"=="1" (
    if exist ".venv" (
        echo [1/3] Membersihkan .venv yang belum selesai dibuat...
        rmdir /s /q ".venv"
    )
    echo [1/3] Menyiapkan lingkungan lokal terisolasi ^(.venv^)...
    %PY_CMD% -m venv .venv
    if errorlevel 1 (
        echo [ERROR] Gagal membuat virtual environment lokal.
        popd
        pause
        exit /b 1
    )
)

".venv\Scripts\python.exe" -c "import flask, reportlab, docx, PIL" >nul 2>&1
if errorlevel 1 (
    echo [2/3] Memasang paket lokal di dalam folder aplikasi ^(hanya sekali, butuh 1-2 menit - jangan tutup jendela^)...
    ".venv\Scripts\python.exe" -m pip install --no-cache-dir --disable-pip-version-check -r requirements.txt
    if errorlevel 1 (
        echo [ERROR] Gagal memasang paket. Pastikan koneksi internet aktif saat setup pertama.
        popd
        pause
        exit /b 1
    )
)

echo [3/3] Menjalankan ATS CV Builder secara lokal ^(127.0.0.1^)...
echo [INFO] Lisensi: GNU AGPLv3 ^(lihat LICENSE^) - Privasi & Penafian: lihat PRIVACY.md ^(AS-IS / tanpa garansi^).
".venv\Scripts\python.exe" app.py
set "APP_EXIT=%errorlevel%"
popd
if not "%APP_EXIT%"=="0" pause
exit /b %APP_EXIT%
