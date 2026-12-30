import os
import re
import socket
import webbrowser
from threading import Timer

from flask import Flask, Response, jsonify, request, send_from_directory

from exporters import generate_docx_bytes, generate_pdf_bytes

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")

app = Flask(__name__, static_folder=STATIC_DIR, static_url_path="/static")


def _safe_filename(custom_name: str, fallback_name: str, layout: str, ext: str) -> str:
    raw = (custom_name or "").strip()
    if raw:
        raw = re.sub(r"\.(pdf|docx|json)$", "", raw, flags=re.IGNORECASE)
        base = re.sub(r"[^A-Za-z0-9._ -]+", "-", raw).strip(" -.")
        if base:
            return f"{base}.{ext}"
    base = re.sub(r"[^A-Za-z0-9]+", "-", (fallback_name or "ATS-CV").strip()).strip("-")
    if not base:
        base = "ATS-CV"
    return f"{base}-CV-{layout}.{ext}"


def _pick_free_port(preferred: int = 8788, attempts: int = 12) -> int:
    for port in range(preferred, preferred + attempts):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(("127.0.0.1", port)) != 0:
                return port
    return preferred


@app.route("/")
def index():
    return send_from_directory(STATIC_DIR, "index.html")


@app.route("/api/health")
def health():
    return jsonify({"status": "ok", "exporters": ["pdf", "docx"]})


@app.route("/api/export/pdf", methods=["POST"])
def export_pdf():
    data = request.get_json(force=True, silent=True) or {}
    pdf_bytes = generate_pdf_bytes(data)
    filename = _safe_filename(
        data.get("fileName", ""),
        (data.get("personal") or {}).get("fullName", "ATS-CV"),
        data.get("layout", "classic"),
        "pdf",
    )
    return Response(
        pdf_bytes,
        mimetype="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.route("/api/export/docx", methods=["POST"])
def export_docx():
    data = request.get_json(force=True, silent=True) or {}
    docx_bytes = generate_docx_bytes(data)
    filename = _safe_filename(
        data.get("fileName", ""),
        (data.get("personal") or {}).get("fullName", "ATS-CV"),
        data.get("layout", "classic"),
        "docx",
    )
    return Response(
        docx_bytes,
        mimetype="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


if __name__ == "__main__":
    dev_mode = os.environ.get("CV_BUILDER_DEBUG") == "1"
    preferred_port = int(os.environ.get("CV_BUILDER_PORT", "8788"))
    port = preferred_port if dev_mode else _pick_free_port(preferred_port)
    url = f"http://127.0.0.1:{port}"
    print(f"ATS CV Builder berjalan secara lokal di {url}")
    print("Tekan Ctrl+C atau tutup jendela ini untuk menghentikan aplikasi.")
    if os.environ.get("CV_BUILDER_NO_OPEN") != "1" and os.environ.get("WERKZEUG_RUN_MAIN") != "true":
        Timer(0.9, lambda: webbrowser.open(url)).start()
    app.run(host="127.0.0.1", port=port, debug=dev_mode, use_reloader=dev_mode)
