# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 rfsyhmmm - See LICENSE for full GNU AGPLv3 terms.

import base64
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from io import BytesIO

from docx import Document
from PIL import Image
from pypdf import PdfReader

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

from app import _safe_filename, app
from exporters import generate_docx_bytes, generate_pdf_bytes
from exporters.image_utils import decode_profile_photo


class TestSecurityAndApi(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.headers = {
            "Host": "127.0.0.1:8788",
            "Origin": "http://127.0.0.1:8788",
            "Content-Type": "application/json",
        }

    def test_health_and_security_headers(self):
        resp = self.client.get("/api/health", headers={"Host": "127.0.0.1:8788"})
        self.assertEqual(resp.status_code, 200)
        body = resp.get_json()
        self.assertEqual(body.get("app"), "ats-cv-builder")
        self.assertEqual(resp.headers.get("X-Frame-Options"), "DENY")
        self.assertEqual(resp.headers.get("X-Content-Type-Options"), "nosniff")
        self.assertEqual(resp.headers.get("Referrer-Policy"), "no-referrer")
        self.assertEqual(resp.headers.get("Cache-Control"), "no-store")
        self.assertIn("connect-src 'self'", resp.headers.get("Content-Security-Policy", ""))

    def test_dns_rebinding_blocked(self):
        resp = self.client.get("/api/health", headers={"Host": "evil.example:8788"})
        self.assertEqual(resp.status_code, 403)

    def test_csrf_cross_origin_cross_port_and_text_plain_blocked(self):
        payload = json.dumps({"personal": {"fullName": "Test"}})
        # Cross-origin website
        r1 = self.client.post(
            "/api/export/pdf",
            data=payload,
            headers={"Host": "127.0.0.1:8788", "Origin": "https://evil.example", "Content-Type": "application/json"},
        )
        self.assertEqual(r1.status_code, 403)
        # Cross-port local origin
        r2 = self.client.post(
            "/api/export/pdf",
            data=payload,
            headers={"Host": "127.0.0.1:8788", "Origin": "http://localhost:3000", "Content-Type": "application/json"},
        )
        self.assertEqual(r2.status_code, 403)
        # Simple-request text/plain CSRF
        r3 = self.client.post(
            "/api/export/pdf",
            data=payload,
            headers={"Host": "127.0.0.1:8788", "Content-Type": "text/plain"},
        )
        self.assertEqual(r3.status_code, 415)

    def test_content_disposition_injection_and_windows_reserved_names(self):
        fn1 = _safe_filename("", "Alex", 'x"; filename="spoof.html', "pdf")
        self.assertNotIn('"', fn1)
        self.assertTrue(fn1.endswith("-CV-classic.pdf"))
        fn2 = _safe_filename("", "Alex", "classic\r\nX-Evil: 1", "docx")
        self.assertNotIn("\r", fn2)
        self.assertNotIn("\n", fn2)
        self.assertTrue(fn2.endswith("-CV-classic.docx"))
        fn3 = _safe_filename("CON", "NUL", "classic", "pdf")
        self.assertTrue(fn3.startswith("ATS-CV-CV-"))

        resp = self.client.post(
            "/api/export/pdf",
            data=json.dumps({"fileName": "", "layout": "classic\r\nX-Evil: 1", "personal": {"fullName": "Alex"}}),
            headers=self.headers,
        )
        self.assertEqual(resp.status_code, 200)
        self.assertNotIn("X-Evil", resp.headers)

    def test_malformed_json_and_numeric_fields_never_500(self):
        # JSON array -> 400
        r_arr = self.client.post("/api/export/pdf", data="[1,2,3]", headers=self.headers)
        self.assertEqual(r_arr.status_code, 400)
        # Non-dict personal & numeric fields & invalid span -> safe 200
        weird = {
            "layout": "harvard",
            "personal": "not-a-dict",
            "awards": [{"title": "Winner", "issuer": "Org", "year": 2026}, "bad-item"],
            "customSections": [
                {
                    "id": "cs1",
                    "title": "Grid",
                    "enabled": True,
                    "direction": "horizontal",
                    "blocks": [{"span": "wide", "label": "A", "metaRight": 2026, "value": "Test"}],
                }
            ],
        }
        r_pdf = self.client.post("/api/export/pdf", data=json.dumps(weird), headers=self.headers)
        self.assertEqual(r_pdf.status_code, 200)
        r_docx = self.client.post("/api/export/docx", data=json.dumps(weird), headers=self.headers)
        self.assertEqual(r_docx.status_code, 200)

    def test_xml_control_chars_and_unicode_emojis_safe_in_pdf_and_docx(self):
        dirty = {
            "layout": "classic",
            "personal": {"fullName": "Alex\x00 Morgan\x0b 🚀", "email": "alex@example.com"},
            "summary": "Built APIs \u2192 2x faster \u2713 with zero downtime \x0c\x1f ✅",
            "experience": [
                {
                    "role": "Engineer\x07",
                    "company": "A & B <Corp>",
                    "period": "2024\u20142026",
                    "bullets": ["Migrated DB \u21d2 40% latency drop 🚀", "Clean\x00bullet"],
                }
            ],
        }
        pdf_bytes = generate_pdf_bytes(dirty)
        docx_bytes = generate_docx_bytes(dirty)

        pdf_text = "\n".join(p.extract_text() or "" for p in PdfReader(BytesIO(pdf_bytes)).pages)
        self.assertIn("ALEX MORGAN", pdf_text)
        self.assertIn("->", pdf_text)
        self.assertIn("A & B <Corp>", pdf_text)

        doc = Document(BytesIO(docx_bytes))
        docx_text = "\n".join(p.text for p in doc.paragraphs)
        self.assertIn("ALEX MORGAN", docx_text)
        self.assertIn("->", docx_text)
        self.assertNotIn("\x00", docx_text)
        self.assertNotIn("\x0b", docx_text)

    def test_photo_decoder_strips_exif_outputs_jpeg_and_blocks_bad_inputs(self):
        # Create JPEG with EXIF Artist tag
        img = Image.new("RGB", (600, 600), (80, 120, 200))
        exif = img.getexif()
        exif[315] = "Secret Camera Owner"
        buf = BytesIO()
        img.save(buf, format="JPEG", exif=exif.tobytes())
        b64 = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("ascii")

        out = decode_profile_photo(b64)
        self.assertIsNotNone(out)
        with Image.open(out) as res:
            self.assertEqual(res.format, "JPEG")
            self.assertEqual(len(res.getexif()), 0)
            self.assertLessEqual(res.width, 420)

        # Reject SVG, external URL, corrupt base64, oversized dims
        self.assertIsNone(decode_profile_photo("data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="))
        self.assertIsNone(decode_profile_photo("https://evil.example/tracker.png"))
        self.assertIsNone(decode_profile_photo("data:image/jpeg;base64,NOT_VALID_IMG"))

        huge = Image.new("RGB", (4500, 4500), (255, 255, 255))
        hbuf = BytesIO()
        huge.save(hbuf, format="PNG")
        hb64 = "data:image/png;base64," + base64.b64encode(hbuf.getvalue()).decode("ascii")
        self.assertIsNone(decode_profile_photo(hb64))

    def test_long_unbroken_right_token_no_layout_error(self):
        data = {
            "layout": "harvard",
            "personal": {"fullName": "Alex Morgan", "portfolio": "https://" + "a" * 160 + ".example.com"},
            "experience": [
                {
                    "role": "Developer",
                    "company": "Acme",
                    "location": "VeryLongUnbrokenLocationToken" * 5,
                    "period": "2024-2026-" + "X" * 80,
                    "bullets": ["Normal bullet"],
                }
            ],
        }
        pdf_bytes = generate_pdf_bytes(data)
        self.assertGreater(len(pdf_bytes), 1000)

    def test_uninstall_bat_rejects_prompt_injection_on_windows(self):
        if os.name != "nt":
            self.skipTest("Windows-only batch test")
        with tempfile.TemporaryDirectory() as tmp:
            ok_dir = os.path.join(tmp, "cv-builder")
            os.makedirs(os.path.join(ok_dir, "static"))
            os.makedirs(os.path.join(ok_dir, ".venv"))
            for rel in ("app.py", "requirements.txt", os.path.join("static", "index.html")):
                with open(os.path.join(ok_dir, rel), "w", encoding="utf-8") as fh:
                    fh.write("x")
            shutil.copy(os.path.join(ROOT, "uninstall.bat"), os.path.join(ok_dir, "uninstall.bat"))

            # Malicious quote/ampersand input must safely cancel without deleting .venv or executing commands
            res = subprocess.run(
                ["cmd", "/c", "uninstall.bat"],
                cwd=ok_dir,
                input='" & echo INJECTED_CMD\n\n',
                text=True,
                capture_output=True,
            )
            self.assertEqual(res.returncode, 0)
            self.assertNotIn("INJECTED_CMD", res.stdout)
            self.assertTrue(os.path.isdir(os.path.join(ok_dir, ".venv")))


if __name__ == "__main__":
    unittest.main(verbosity=2)
