@echo off
setlocal
cd /d "%~dp0"

if not exist "app.py" (
    echo [BATAL] File ini harus dijalankan dari dalam folder aplikasi cv-builder.
    pause
    exit /b 1
)
if not exist "requirements.txt" (
    echo [BATAL] Struktur folder cv-builder tidak valid. Tidak ada file yang dihapus.
    pause
    exit /b 1
)
if not exist "static\index.html" (
    echo [BATAL] Struktur folder cv-builder tidak valid. Tidak ada file yang dihapus.
    pause
    exit /b 1
)

echo ============================================================
echo   ATS CV Builder - Pembersihan Aman ^(Safe Uninstall^)
echo ============================================================
echo.
echo Script ini HANYA menghapus cache dan environment lokal aplikasi:
echo   - .venv ^(paket Python terisolasi milik aplikasi ini^)
echo   - __pycache__ dan exporters\__pycache__
echo.
echo Yang TIDAK disentuh sama sekali:
echo   - File CV Anda ^(.json, .pdf, .docx^)
echo   - Instalasi Python sistem, PATH, dan Windows Registry
echo   - Folder atau file lain di komputer Anda
echo.
set /p "CONFIRM=Lanjutkan pembersihan environment lokal? (Y/N): "
if /i not "%CONFIRM%"=="Y" (
    echo Dibatalkan. Tidak ada file yang dihapus.
    pause
    exit /b 0
)

echo.
if exist ".venv" (
    echo Menghapus .venv ...
    rmdir /s /q ".venv"
    if exist ".venv" (
        echo [PERINGATAN] Sebagian folder .venv masih digunakan.
        echo Tutup jendela ATS CV Builder yang masih berjalan, lalu jalankan uninstall.bat lagi.
        pause
        exit /b 1
    )
) else (
    echo Folder .venv tidak ditemukan ^(sudah bersih^).
)

if exist "__pycache__" (
    echo Menghapus __pycache__ ...
    rmdir /s /q "__pycache__"
)
if exist "exporters\__pycache__" (
    echo Menghapus exporters\__pycache__ ...
    rmdir /s /q "exporters\__pycache__"
)

echo.
echo [SELESAI] Environment lokal dan cache aplikasi sudah bersih 100%%.
echo.
echo Untuk menghapus program sepenuhnya:
echo   1. Tutup jendela ini.
echo   2. Hapus folder cv-builder ini seperti biasa ^(klik kanan - Delete^).
echo.
echo Catatan: Aplikasi ini tidak menulis apa pun ke Windows Registry,
echo Startup, atau Python global komputer Anda.
echo.
pause
