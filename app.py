# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 rfsyhmmm - See LICENSE for full GNU AGPLv3 terms.

import json
import os
import re
import socket
import sys
import time
import urllib.request
import webbrowser
from threading import Thread
from urllib.parse import urlparse

from flask import Flask, Response, jsonify, request, send_from_directory
from werkzeug.exceptions import HTTPException

from exporters import generate_docx_bytes, generate_pdf_bytes
from exporters.common import VALID_LAYOUTS, as_dict

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")

app = Flask(__name__, static_folder=STATIC_DIR, static_url_path="/static")
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024 * 1024  # 8 MB cap

_LOCAL_HOST_RE = re.compile(r"^(127\.0\.0\.1|localhost)(:\d+)?$", re.IGNORECASE)
_WIN_RESERVED = frozenset(
    {"CON", "PRN", "AUX", "NUL"}
    | {f"COM{i}" for i in range(1, 10)}
    | {f"LPT{i}" for i in range(1, 10)}
)


class _NoRedirectHandler(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def _safe_filename(custom_name, fallback_name, layout, ext: str) -> str:
    """Build a sanitized export filename safe against header injection and Windows reserved names."""
    safe_ext = "docx" if str(ext).lower() == "docx" else "pdf"
    safe_layout = str(layout).strip().lower() if isinstance(layout, str) and str(layout).strip().lower() in VALID_LAYOUTS else "classic"
    raw = str(custom_name or "").strip() if not isinstance(custom_name, (dict, list)) else ""
    if raw:
        raw = re.sub(r"\.(pdf|docx|json)$", "", raw, flags=re.IGNORECASE)
        base = re.sub(r"[^A-Za-z0-9._ -]+", "-", raw).strip(" -.")[:80].strip(" -.")
        if base and base.upper().split(".")[0] not in _WIN_RESERVED:
            return f"{base}.{safe_ext}"
    fb = str(fallback_name or "ATS-CV").strip() if not isinstance(fallback_name, (dict, list)) else "ATS-CV"
    base = re.sub(r"[^A-Za-z0-9]+", "-", fb).strip("-")[:60].strip("-")
    if not base or base.upper() in _WIN_RESERVED:
        base = "ATS-CV"
    return f"{base}-CV-{safe_layout}.{safe_ext}"


def _is_cv_builder_running(port: int) -> bool:
    """Check if ATS CV Builder is already serving on loopback port without obeying system proxies or redirects."""
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), _NoRedirectHandler())
    req = urllib.request.Request(f"http://127.0.0.1:{port}/api/health", headers={"Host": f"127.0.0.1:{port}"})
    try:
        with opener.open(req, timeout=0.8) as resp:
            if resp.status != 200:
                return False
            payload = json.loads(resp.read(1024).decode("utf-8", errors="ignore"))
            return isinstance(payload, dict) and payload.get("app") == "ats-cv-builder"
    except Exception:
        return False


def _pick_free_port(preferred: int = 8788, attempts: int = 12) -> int:
    for port in range(preferred, preferred + attempts):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(("127.0.0.1", port)) != 0:
                return port
    return preferred


def _open_when_ready(port: int, url: str, timeout_sec: float = 12.0) -> None:
    """Wait until Flask accepts connections before opening the browser (prevents ERR_CONNECTION_REFUSED on slow HDDs)."""
    deadline = time.monotonic() + timeout_sec
    while time.monotonic() < deadline:
        try:
            with socket.create_connection(("127.0.0.1", port), timeout=0.25):
                webbrowser.open(url)
                return
        except OSError:
            time.sleep(0.15)


@app.before_request
def _guard_localhost_origin():
    """Block DNS rebinding (invalid Host) and cross-origin/cross-port simple-request CSRF."""
    host = (request.host or "").strip()
    if not _LOCAL_HOST_RE.match(host):
        return jsonify({"error": "Invalid Host header"}), 403

    if request.method in ("POST", "PUT", "PATCH", "DELETE"):
        src = request.headers.get("Origin") or request.headers.get("Referer")
        if src:
            parsed = urlparse(src)
            if parsed.scheme != "http" or (parsed.netloc or "").lower() != host.lower():
                return jsonify({"error": "Cross-origin request blocked"}), 403
        if not request.is_json:
            return jsonify({"error": "Content-Type must be application/json"}), 415


@app.after_request
def _security_headers(resp):
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["X-Frame-Options"] = "DENY"
    resp.headers["Referrer-Policy"] = "no-referrer"
    resp.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline'; "
        "style-src 'self' 'unsafe-inline'; "
        "img-src 'self' data: blob:; "
        "connect-src 'self'; "
        "object-src 'none'; "
        "base-uri 'self'; "
        "form-action 'none'; "
        "frame-ancestors 'none'"
    )
    if request.path.startswith("/api/"):
        resp.headers["Cache-Control"] = "no-store"
    return resp


@app.errorhandler(413)
def _handle_too_large(_err):
    return jsonify({"error": "Ukuran payload melebihi batas maksimum 8 MB"}), 413


@app.errorhandler(Exception)
def _handle_unexpected(err):
    if isinstance(err, HTTPException):
        return jsonify({"error": err.description or "Request error"}), err.code
    return jsonify({"error": "Terjadi kesalahan saat memproses dokumen"}), 500


@app.route("/")
def index():
    return send_from_directory(STATIC_DIR, "index.html")


@app.route("/api/health")
def health():
    return jsonify({"status": "ok", "app": "ats-cv-builder", "exporters": ["pdf", "docx"]})


def _parse_cv_payload():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return None
    return data


@app.route("/api/export/pdf", methods=["POST"])
def export_pdf():
    data = _parse_cv_payload()
    if data is None:
        return jsonify({"error": "Payload JSON harus berupa objek"}), 400
    pdf_bytes = generate_pdf_bytes(data)
    personal = as_dict(data.get("personal"))
    filename = _safe_filename(
        data.get("fileName", ""),
        personal.get("fullName", "ATS-CV"),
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
    data = _parse_cv_payload()
    if data is None:
        return jsonify({"error": "Payload JSON harus berupa objek"}), 400
    docx_bytes = generate_docx_bytes(data)
    personal = as_dict(data.get("personal"))
    filename = _safe_filename(
        data.get("fileName", ""),
        personal.get("fullName", "ATS-CV"),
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

    if not dev_mode and _is_cv_builder_running(preferred_port):
        existing_url = f"http://127.0.0.1:{preferred_port}"
        print(f"ATS CV Builder sudah aktif di {existing_url} - membuka ulang browser...")
        if os.environ.get("CV_BUILDER_NO_OPEN") != "1":
            webbrowser.open(existing_url)
        sys.exit(0)

    port = preferred_port if dev_mode else _pick_free_port(preferred_port)
    url = f"http://127.0.0.1:{port}"
    print(f"ATS CV Builder berjalan secara lokal di {url}")
    if port != preferred_port:
        print(f"[INFO] Port {preferred_port} dipakai aplikasi lain; memakai port {port}. Simpan cadangan via Save JSON.")
    print("Tekan Ctrl+C atau tutup jendela ini untuk menghentikan aplikasi.")
    if os.environ.get("CV_BUILDER_NO_OPEN") != "1" and os.environ.get("WERKZEUG_RUN_MAIN") != "true":
        Thread(target=_open_when_ready, args=(port, url), daemon=True).start()
    app.run(host="127.0.0.1", port=port, debug=dev_mode, use_reloader=dev_mode)
