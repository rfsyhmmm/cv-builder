#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

if [ ! -f "app.py" ] || [ ! -f "requirements.txt" ] || [ ! -f "static/index.html" ]; then
  echo "[ABORT] This script must be run inside the cv-builder directory. Nothing was deleted."
  exit 1
fi

echo "============================================================"
echo "  ATS CV Builder - Safe Uninstall Cleanup"
echo "============================================================"
echo ""
echo "This script ONLY removes local runtime directories inside this folder:"
echo "  - .venv (isolated Python environment for this app)"
echo "  - __pycache__ and exporters/__pycache__"
echo ""
echo "Untouched:"
echo "  - Your saved CV files (.json, .pdf, .docx)"
echo "  - System Python, shell config, and all other files on your machine"
echo ""
read -r -p "Proceed with local cleanup? (y/N): " CONFIRM
case "$CONFIRM" in
  [yY]|[yY][eE][sS]) ;;
  *)
    echo "Cancelled. Nothing was deleted."
    exit 0
    ;;
esac

rm -rf "./.venv" "./__pycache__" "./exporters/__pycache__"

echo ""
echo "[DONE] Local runtime environment and cache removed cleanly."
echo "To completely remove the app, simply delete this cv-builder folder."
