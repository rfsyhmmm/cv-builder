@echo off
setlocal
cd /d "%~dp0"

where python >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python belum terpasang di komputer ini.
    echo Unduh Python di: https://www.python.org/downloads/
    echo Pastikan centang "Add python.exe to PATH" saat instalasi.
    pause
    exit /b 1
)

python -c "import flask, reportlab, docx, PIL" >nul 2>&1
if errorlevel 1 (
    echo Memasang paket yang dibutuhkan ^(hanya sekali saat pertama kali^)...
    python -m pip install --upgrade pip >nul 2>&1
    python -m pip install -r requirements.txt
    if errorlevel 1 (
        echo [ERROR] Gagal memasang dependencies. Pastikan koneksi internet aktif saat setup pertama.
        pause
        exit /b 1
    )
)

powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 8788 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"
echo Menjalankan ATS CV Builder di http://127.0.0.1:8788 ...
python app.py
pause
