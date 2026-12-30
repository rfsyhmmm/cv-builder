# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 rfsyhmmm - See LICENSE for full GNU AGPLv3 terms.

import base64
import io
import json
import os
import re
import sys
import unittest
import zlib

import docx

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

import app as cv_app
from exporters import generate_docx_bytes, generate_pdf_bytes


FULL_DATA = {
    "fileName": "Test-CV-Full",
    "paperSize": "A4",
    "enabledSections": {
        "summary": True,
        "education": True,
        "experience": True,
        "volunteering": True,
        "leadership": True,
        "projects": True,
        "awards": True,
        "courses": True,
        "skills": True,
    },
    "personal": {
        "fullName": "Alex Morgan",
        "headline": "Software Engineering Undergraduate | Backend Systems",
        "location": "Jakarta, Indonesia",
        "phone": "+62 811-0000-2048",
        "email": "alex.morgan@example.com",
        "linkedin": "linkedin.com/in/alexmorgan-dev",
        "github": "github.com/alexmorgan-dev",
        "portfolio": "alexmorgan.example.dev",
    },
    "summary": "Computer Science undergraduate focused on backend engineering with Go, Java, and PostgreSQL.",
    "education": [
        {
            "institution": "Pacific Tech University",
            "degree": "Bachelor of Computer Science (B.Sc.) - Expected Graduation: Jul 2027",
            "location": "Jakarta, Indonesia",
            "period": "Aug 2023 - Present",
            "details": [
                "Current GPA: 3.85 / 4.00",
                "Relevant Coursework: Data Structures & Algorithms, Database Systems, Operating Systems",
            ],
        }
    ],
    "experience": [
        {
            "role": "Backend Engineering Intern",
            "company": "Northstar Cloud Labs",
            "location": "Jakarta, Indonesia",
            "period": "Jun 2026 - Sep 2026",
            "bullets": [
                "Built RESTful APIs in Go handling 15,000+ daily sandbox requests.",
                "Optimized PostgreSQL indexes, reducing average query latency by 46%.",
            ],
        }
    ],
    "volunteering": [
        {
            "organization": "OpenTech Community Program",
            "role": "Documentation & Media Volunteer",
            "location": "Jakarta, Indonesia",
            "period": "Sep 2026 - Oct 2026",
            "bullets": [
                "Designed event banners, backdrops, and certificates for 50+ workshop participants.",
                "Produced event documentation videos for community archives.",
            ],
        }
    ],
    "leadership": [
        {
            "organization": "Campus Developer Society",
            "role": "Lead of Backend Engineering Track",
            "location": "Jakarta, Indonesia",
            "period": "Jan 2025 - Dec 2025",
            "bullets": [
                "Organized 6 hands-on technical workshops for 45+ undergraduate members.",
            ],
        }
    ],
    "projects": [
        {
            "name": "CloudLedger - Multi-Tenant Expense API",
            "techStack": "Go, PostgreSQL, Redis, Docker, GitHub",
            "period": "Mar 2026 - May 2026",
            "bullets": [
                "Designed relational database schema and multi-tenant ledger endpoints.",
                "Implemented Redis rate limiting sustaining 2,500+ requests/sec.",
            ],
        },
        {
            "name": "PulseBoard - Team Sprint Tracker",
            "techStack": "TypeScript, Node.js, React, PostgreSQL",
            "period": "Sep 2025 - Dec 2025",
            "bullets": [
                "Built Kanban sprint workspace with automated SLA notifications.",
            ],
        },
    ],
    "awards": [
        {"title": "1st Place - National Collegiate Cloud Hackathon", "issuer": "OpenCloud Summit", "year": "2026"},
    ],
    "courses": [
        {"name": "Cloud Practitioner Essentials", "provider": "Example Cloud Academy", "year": "2026"},
        {"name": "Relational Database Design & SQL Tuning", "provider": "OpenTech Learning", "year": "2025"},
    ],
    "skills": [
        {"category": "Programming Languages", "items": "Go, Java, Python, TypeScript, SQL (PostgreSQL)"},
        {"category": "Frameworks & Backend", "items": "Spring Boot, Node.js, React, Docker, Redis"},
        {"category": "Developer Tools", "items": "Git, GitHub, Postman, Linux, Figma"},
    ],
    "languages": "Indonesian (Native), English (Fluent - IELTS 7.5)",
}

EXPECTED_ORDER = {
    "classic": [
        "SUMMARY",
        "EDUCATION",
        "WORK EXPERIENCE",
        "VOLUNTEERING & COMMUNITY SERVICE",
        "PROJECTS",
        "LEADERSHIP & ORGANIZATIONS",
        "ACHIEVEMENTS & AWARDS",
        "CERTIFICATIONS & TRAINING",
        "SKILLS & LANGUAGES",
    ],
    "harvard": [
        "SUMMARY",
        "EDUCATION",
        "EXPERIENCE",
        "VOLUNTEERING & COMMUNITY SERVICE",
        "LEADERSHIP & ORGANIZATIONS",
        "PROJECTS",
        "ACHIEVEMENTS & AWARDS",
        "CERTIFICATIONS & TRAINING",
        "SKILLS & LANGUAGES",
    ],
    "jakes": [
        "SUMMARY",
        "EDUCATION",
        "EXPERIENCE",
        "PROJECTS",
        "VOLUNTEERING & COMMUNITY SERVICE",
        "LEADERSHIP & ORGANIZATIONS",
        "ACHIEVEMENTS & AWARDS",
        "CERTIFICATIONS & TRAINING",
        "TECHNICAL SKILLS",
    ],
    "hybrid": [
        "SUMMARY",
        "CORE COMPETENCIES",
        "EDUCATION",
        "WORK EXPERIENCE",
        "PROJECTS",
        "VOLUNTEERING & COMMUNITY SERVICE",
        "LEADERSHIP & ORGANIZATIONS",
        "ACHIEVEMENTS & AWARDS",
        "CERTIFICATIONS & TRAINING",
    ],
    "id_photo": [
        "Work Experience",
        "Education",
        "Leadership & Organizations",
        "Volunteering & Community Service",
        "Projects",
        "Achievements & Awards",
        "Certifications & Training",
        "Skills & Languages",
    ],
}

ALL_HEADINGS = set(sum(EXPECTED_ORDER.values(), []))


def decode_pdf_streams(pdf_bytes: bytes) -> str:
    chunks = re.findall(rb"stream\r?\n(.*?)endstream", pdf_bytes, re.S)
    parts = []
    for ch in chunks:
        try:
            parts.append(zlib.decompress(base64.a85decode(ch.strip(), adobe=True)).decode("latin-1", errors="ignore"))
        except Exception:
            pass
    return "\n".join(parts)


def extract_pdf_hr_widths(pdf_bytes: bytes):
    raw = decode_pdf_streams(pdf_bytes)
    hr_widths = [float(w) for w in re.findall(r"0 0 m ([0-9.]+) 0 l S", raw)]
    return raw, hr_widths


class TestCVBuilderExports(unittest.TestCase):
    def setUp(self):
        self.client = cv_app.app.test_client()

    def test_all_5_layouts_section_order_and_headings_match_exact_spec(self):
        for layout, expected in EXPECTED_ORDER.items():
            for paper in ("A4", "LETTER"):
                payload = {**FULL_DATA, "layout": layout, "paperSize": paper}
                r_docx = self.client.post("/api/export/docx", json=payload)
                self.assertEqual(r_docx.status_code, 200)
                doc = docx.Document(io.BytesIO(r_docx.data))
                if layout != "id_photo":
                    self.assertEqual(len(doc.tables), 0, f"{layout}/{paper} DOCX must have 0 tables")
                docx_headings = [p.text.strip() for p in doc.paragraphs if p.text.strip() in ALL_HEADINGS]
                self.assertEqual(docx_headings, expected, f"DOCX order mismatch for {layout}/{paper}")

                r_pdf = self.client.post("/api/export/pdf", json=payload)
                self.assertEqual(r_pdf.status_code, 200)
                raw = decode_pdf_streams(r_pdf.data)
                found = [(raw.find(f"({h})"), h) for h in ALL_HEADINGS if f"({h})" in raw]
                pdf_headings = [h for _, h in sorted(found)]
                self.assertEqual(pdf_headings, expected, f"PDF order mismatch for {layout}/{paper}")

    def test_id_photo_embeds_uploaded_photo_in_pdf_and_docx(self):
        from PIL import Image
        buf = io.BytesIO()
        Image.new("RGB", (300, 400), (45, 85, 130)).save(buf, format="JPEG")
        data_url = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("ascii")
        payload = json.loads(json.dumps(FULL_DATA))
        payload["layout"] = "id_photo"
        payload["personal"]["photo"] = data_url

        r_pdf = self.client.post("/api/export/pdf", json=payload)
        self.assertEqual(r_pdf.status_code, 200)
        self.assertIn(b"/Subtype /Image", r_pdf.data)

        r_docx = self.client.post("/api/export/docx", json=payload)
        self.assertEqual(r_docx.status_code, 200)
        doc = docx.Document(io.BytesIO(r_docx.data))
        self.assertEqual(len(doc.inline_shapes), 1)
        self.assertEqual(len(doc.tables), 1)

    def test_exact_0pt_right_margin_alignment_hr_vs_dates(self):
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.units import inch

        expected_widths = {
            "classic": A4[0] - 2 * 0.72 * inch,
            "harvard": A4[0] - 2 * 0.62 * inch,
            "jakes": A4[0] - 2 * 0.5 * inch,
            "hybrid": A4[0] - 2 * 0.7 * inch,
            "id_photo": A4[0] - 2 * 0.62 * inch,
        }
        for layout, exp_w in expected_widths.items():
            payload = {**FULL_DATA, "layout": layout, "paperSize": "A4"}
            _, hr_widths = extract_pdf_hr_widths(generate_pdf_bytes(payload))
            for w in hr_widths:
                self.assertAlmostEqual(w, exp_w, places=1)

    def test_custom_sections_and_custom_attributes_export_to_pdf_and_docx(self):
        payload = json.loads(json.dumps(FULL_DATA))
        payload["layout"] = "id_photo"
        payload["personal"]["customFields"] = [{"label": "Website", "value": "alexmorgan.example.dev"}]
        payload["projects"][0]["extraFields"] = [{"label": "Demo", "value": "cloudledger.example.dev"}]
        payload["customSections"] = [
            {
                "id": "cs_1",
                "title": "Publications",
                "enabled": True,
                "items": [
                    {
                        "title": "Scalable Microservices in Go",
                        "subtitle": "Student Systems Journal",
                        "metaRight": "Nov 2026",
                        "extraFields": [{"label": "DOI", "value": "10.1000/demo.2026"}],
                        "bullets": ["Evaluated throughput and latency under high concurrency."],
                    }
                ],
            },
            {
                "id": "cs_2",
                "title": "Hidden Custom Section",
                "enabled": False,
                "items": [{"title": "SHOULD_NOT_APPEAR", "subtitle": "", "metaRight": "", "bullets": []}],
            },
        ]
        r_pdf = self.client.post("/api/export/pdf", json=payload)
        self.assertEqual(r_pdf.status_code, 200)
        raw_pdf = decode_pdf_streams(r_pdf.data)
        for must in ("alexmorgan.example.dev", "cloudledger.example.dev", "Publications", "Scalable Microservices in Go", "10.1000/demo.2026"):
            self.assertIn(must, raw_pdf)
        self.assertNotIn("SHOULD_NOT_APPEAR", raw_pdf)

        r_docx = self.client.post("/api/export/docx", json=payload)
        self.assertEqual(r_docx.status_code, 200)
        doc = docx.Document(io.BytesIO(r_docx.data))
        dtxt = "\n".join(p.text for p in doc.paragraphs)
        for must in ("alexmorgan.example.dev", "cloudledger.example.dev", "Publications", "Scalable Microservices in Go", "10.1000/demo.2026"):
            self.assertIn(must, dtxt)
        self.assertNotIn("SHOULD_NOT_APPEAR", dtxt)

    def test_dynamic_section_order_and_444_horizontal_grid(self):
        payload = json.loads(json.dumps(FULL_DATA))
        payload["layout"] = "classic"
        payload["customSections"] = [
            {
                "id": "cs_grid",
                "title": "Core Highlights",
                "enabled": True,
                "direction": "horizontal",
                "gridPreset": "4|4|4",
                "blocks": [
                    {"id": "b1", "span": 4, "label": "Backend", "sublabel": "Go & Java", "metaRight": "2 yrs", "value": "REST APIs\nPostgreSQL", "extraFields": []},
                    {"id": "b2", "span": 4, "label": "Frontend", "sublabel": "React", "metaRight": "1.5 yrs", "value": "TypeScript\nDesign Systems", "extraFields": []},
                    {"id": "b3", "span": 4, "label": "DevOps", "sublabel": "Docker & Git", "metaRight": "2 yrs", "value": "CI/CD\nLinux", "extraFields": []},
                ],
            }
        ]
        payload["sectionOrder"] = ["projects", "cs_grid", "skills", "education", "summary", "experience", "volunteering", "leadership", "awards", "courses"]

        r_docx = self.client.post("/api/export/docx", json=payload)
        self.assertEqual(r_docx.status_code, 200)
        doc = docx.Document(io.BytesIO(r_docx.data))
        headings_to_check = {"PROJECTS", "CORE HIGHLIGHTS", "SKILLS & LANGUAGES", "EDUCATION", "SUMMARY"}
        docx_order = [p.text.strip() for p in doc.paragraphs if p.text.strip() in headings_to_check]
        self.assertEqual(docx_order, ["PROJECTS", "CORE HIGHLIGHTS", "SKILLS & LANGUAGES", "EDUCATION", "SUMMARY"])
        self.assertEqual(len(doc.tables), 1)
        self.assertEqual(len(doc.tables[0].rows[0].cells), 3)

        r_pdf = self.client.post("/api/export/pdf", json=payload)
        self.assertEqual(r_pdf.status_code, 200)
        raw_pdf = decode_pdf_streams(r_pdf.data)
        pdf_pos = [(raw_pdf.find(f"({h})"), h) for h in headings_to_check]
        pdf_order = [h for _, h in sorted(pdf_pos)]
        self.assertEqual(pdf_order, ["PROJECTS", "CORE HIGHLIGHTS", "SKILLS & LANGUAGES", "EDUCATION", "SUMMARY"])

    def test_zero_em_or_en_dashes_even_with_dirty_input(self):
        dirty = json.loads(json.dumps(FULL_DATA))
        dirty["summary"] = "Dirty \u2014 emdash and \u2013 endash"
        dirty["projects"][0]["name"] = "CloudLedger \u2014 API"
        for layout in EXPECTED_ORDER:
            payload = {**dirty, "layout": layout}
            doc = docx.Document(io.BytesIO(generate_docx_bytes(payload)))
            full_txt = "\n".join(p.text for p in doc.paragraphs)
            self.assertNotIn("\u2014", full_txt)
            self.assertNotIn("\u2013", full_txt)
            self.assertIn("Dirty - emdash and - endash", full_txt)

            raw_pdf = decode_pdf_streams(generate_pdf_bytes(payload))
            self.assertIn("Dirty - emdash and - endash", raw_pdf)
            self.assertIn("CloudLedger - API", raw_pdf)

    def test_every_section_toggle_off_omits_section(self):
        section_to_marker = {
            "summary": "Computer Science undergraduate focused",
            "education": "Pacific Tech University",
            "experience": "Northstar Cloud Labs",
            "volunteering": "OpenTech Community Program",
            "leadership": "Campus Developer Society",
            "projects": "CloudLedger",
            "awards": "OpenCloud Summit",
            "courses": "Example Cloud Academy",
            "skills": "Programming Languages",
        }
        for sec_key, marker in section_to_marker.items():
            toggles = {k: True for k in section_to_marker}
            toggles[sec_key] = False
            payload = {**FULL_DATA, "layout": "harvard", "enabledSections": toggles}
            doc = docx.Document(io.BytesIO(generate_docx_bytes(payload)))
            docx_txt = "\n".join(p.text for p in doc.paragraphs)
            self.assertNotIn(marker.upper(), docx_txt.upper())

            raw_pdf = decode_pdf_streams(generate_pdf_bytes(payload))
            self.assertNotIn(marker.upper(), raw_pdf.upper())

    def test_dummy_profile_json_exports_cleanly(self):
        with open(os.path.join(ROOT, "dummy-profile.json"), encoding="utf-8") as f:
            dummy = json.load(f)
        self.assertEqual(self.client.post("/api/export/pdf", json=dummy).status_code, 200)
        self.assertEqual(self.client.post("/api/export/docx", json=dummy).status_code, 200)


if __name__ == "__main__":
    unittest.main(verbosity=2)
