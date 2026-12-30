@echo off
setlocal
cd /d "%~dp0"

where python >nul 2>&1
if errorlevel 1 (
    echo [INFO] Python 3.10+ belum terpasang di komputer ini.
    echo Silakan unduh di: https://www.python.org/downloads/
    echo Pastikan centang "Add python.exe to PATH" saat instalasi.
    pause
    exit /b 1
)

if not exist ".venv\Scripts\python.exe" (
    echo Menyiapkan lingkungan lokal terisolasi ^(.venv^)...
    python -m venv .venv
    if errorlevel 1 (
        echo [ERROR] Gagal membuat virtual environment lokal.
        pause
        exit /b 1
    )
)

".venv\Scripts\python.exe" -c "import flask, reportlab, docx, PIL" >nul 2>&1
if errorlevel 1 (
    echo Memasang paket lokal di dalam folder aplikasi ^(hanya sekali^)...
    ".venv\Scripts\python.exe" -m pip install --no-cache-dir --disable-pip-version-check -r requirements.txt
    if errorlevel 1 (
        echo [ERROR] Gagal memasang paket. Pastikan koneksi internet aktif saat setup pertama.
        pause
        exit /b 1
    )
)

echo [INFO] Penggunaan aplikasi ini tunduk pada LICENSE ^(GNU AGPLv3^) dan PRIVACY.md ^(AS-IS / tanpa garansi^).
echo Menjalankan ATS CV Builder secara lokal ^(127.0.0.1^)...
".venv\Scripts\python.exe" app.py
pause
