<div align="center">

# ATS CV Builder

**100% Offline, Privacy-First ATS Resume & CV Builder**  
5 Formal Layouts · 10 Industry Presets · Custom 12-Column Grid · Searchable PDF & Native DOCX Export

<p>
  <a href="https://github.com/rfsyhmmm/cv-builder/releases"><img src="https://img.shields.io/github/downloads/rfsyhmmm/cv-builder/total?style=flat-square&color=2563eb&label=Downloads" alt="Downloads" /></a>
  <a href="https://github.com/rfsyhmmm/cv-builder/releases/latest"><img src="https://img.shields.io/github/v/release/rfsyhmmm/cv-builder?style=flat-square&color=059669&label=Release" alt="Latest Release" /></a>
  <a href="https://github.com/rfsyhmmm/cv-builder/stargazers"><img src="https://img.shields.io/github/stars/rfsyhmmm/cv-builder?style=flat-square&color=0f172a&label=Stars" alt="Stars" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-AGPL%20v3-475569?style=flat-square" alt="GNU AGPLv3 License" /></a>
</p>

<p>
  <strong>Language:</strong>
  <code>English</code> · <a href="README.id.md">Bahasa Indonesia</a>
</p>

<p>
  <a href="#description">Description</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#features">Features</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#career-presets">Career Presets</a> ·
  <a href="#privacy-and-legal">Privacy &amp; Terms</a> ·
  <a href="https://rfsyhmmm.github.io/cv-builder/">Setup Guide Page</a>
</p>

</div>

---

## Description

**ATS CV Builder** is a lightweight, local-first web application designed to build clean, formal, ATS-friendly resumes and CVs without uploading personal data to external servers.

Every export produces:
- **Searchable Vector PDF (`.pdf`)** with selectable text layers and exact 0pt left/right margin alignment (never rasterized screenshots).
- **Native Word Document (`.docx`)** using clean paragraphs and right-aligned tab stops (zero layout tables on standard ATS formats), ready to edit in Word or upload directly to cloud document editors.

![Main Editor and Live A4 Preview](docs/screenshots/preview-main.png)

---

## Screenshots

<details open>
<summary><strong>1. Split-Screen Editor &amp; Live A4 / Letter Preview</strong></summary>
<br />

![Split-Screen Editor and Live A4 Preview](docs/screenshots/preview-main.png)

</details>

<details>
<summary><strong>2. Custom Section &amp; 12-Column Proportional Grid (4|4|4)</strong></summary>
<br />

![Custom Section 12-Column Grid Builder](docs/screenshots/preview-custom-grid.png)

</details>

<details>
<summary><strong>3. Interactive Animated Onboarding Guide (?)</strong></summary>
<br />

![Interactive Animated Onboarding Guide](docs/screenshots/preview-guide.png)

</details>

---

## Features

| Feature | Details |
| :--- | :--- |
| **5 Formal Layouts** | `Classic`, `Academic`, `Compact Tech`, `Hybrid` (photo-free), and `ID Photo` (with 3x4 portrait photo uploader and automatic center-crop). |
| **10 Searchable Career Presets** | Search your industry to auto-configure optimal layout, section toggles, specialized custom sections, or load a complete synthetic mockup. |
| **Toggle & Dynamic Section Order** | Turn any section ON/OFF (e.g., disable Work Experience for undergraduates) and drag-and-drop to reorder built-in or custom sections. |
| **Custom Section & 12-Col Grid** | Build Vertical or Horizontal (`12`, `6\|6`, `8\|4`, `4\|4\|4`, `3\|3\|3\|3`) sections with drag-and-drop blocks and custom `Label: Value` attributes. |
| **Exact A4 / Letter Canvas** | 1:1 physical canvas sizing (`A4` & `US Letter`) with automatic page-break guides so you immediately know if your CV crosses page 1. |
| **Two-Way Edit Canvas** | Toggle `Edit Canvas` ON to edit text directly on the document sheet while syncing live to the left form fields. |
| **Interactive Guide (`?`)** | Built-in translucent spotlight tour with live animations for new users, reopenable anytime from the top bar. |
| **Offline Privacy & JSON Backup** | Runs 100% locally (`http://127.0.0.1:8788`). Save/Load `.json` snapshots anytime with custom export filenames. |

---

## Installation

Setup takes **less than 5 clicks** - dependencies install automatically on first launch.

> **Prerequisite:** [Python 3.10+](https://www.python.org/downloads/) installed (check *"Add Python to PATH"* during Windows installation).

<details open>
<summary><strong>Windows (3 Steps - Recommended)</strong></summary>

1. Download the official release ZIP: [**Download Latest ZIP**](https://github.com/rfsyhmmm/cv-builder/releases/latest/download/cv-builder-v1.0.0.zip) and **Extract All**.
2. Open the extracted folder and double-click **`start.bat`** *(creates an isolated local `.venv` inside the folder and installs dependencies automatically on first run)*.
3. Your browser opens **`http://127.0.0.1:8788`** automatically.

> **Security Note:** `start.bat` is a plain-text script you can inspect in Notepad before running. It installs dependencies strictly inside a local `.venv` folder (zero changes to your global Python) and binds only to `127.0.0.1` (localhost). If Windows SmartScreen prompts on first download, click **More info -> Run anyway**.

</details>

<details>
<summary><strong>macOS / Linux</strong></summary>

```bash
git clone https://github.com/rfsyhmmm/cv-builder.git
cd cv-builder
chmod +x start.sh
./start.sh
```

</details>

<details>
<summary><strong>Uninstall / Clean Removal</strong></summary>

This app is 100% portable and **never writes to Windows Registry, Startup, System PATH, global Python, or pip cache** (`--no-cache-dir`).

1. Close the running app window.
2. *(Optional)* Double-click **`uninstall.bat`** (Windows) or run `./uninstall.sh` (macOS/Linux) to cleanly remove the local `.venv` and `__pycache__` folders without touching your saved CV files or system configuration.
3. Delete the `cv-builder` folder (Send to Recycle Bin / Move to Trash).

</details>

<details>
<summary><strong>Run Automated Test Suite</strong></summary>

```powershell
# Windows (uses the isolated local .venv)
.venv\Scripts\python.exe -m unittest discover -s tests -v
```

```bash
# macOS / Linux
.venv/bin/python -m unittest discover -s tests -v
```

</details>

---

## Career Presets

Built-in searchable presets automatically configure relevant layouts and specialized sections:

- **Software, IT & Data** - `Projects`, `Technical Skills`, `Certifications`
- **Finance, Accounting & Consulting** - `Education`, `Selected Deal & Advisory Experience`, `Licenses`
- **Engineering & Manufacturing** - `Technical Projects`, `Safety Standards & Technical Licenses` (`6|6`)
- **Healthcare & Clinical** - `Licenses & Registrations` (`6|6`), `Clinical Rotations`
- **Academia, Research & Science** - `Research Experience`, `Publications & Conferences`, `Teaching`
- **Product, Marketing & Creative** - `Core Competencies`, `Key Impact & Campaign Highlights` (`4|4|4`)
- **Business, Operations & HR** - `Operational Achievements` (`4|4|4`), `Certifications`
- **Legal & Compliance** - `Bar Admissions & Licenses`, `Representative Matters`
- **Education & Teaching** - `Teaching Credentials` (`6|6`), `Volunteering`, `Awards`
- **Fresh Graduate / Student & Internship** - `Education` first, `Projects`, `Organizations`, `Volunteering` (`Work Experience` OFF)

---

## Privacy & Legal

See [**Privacy Notice & Disclaimer**](PRIVACY.md) ([web version](https://rfsyhmmm.github.io/cv-builder/privacy.html?lang=en)), [**GNU AGPLv3 License**](LICENSE), [**Security Policy**](SECURITY.md), and [**Contributing Guide**](CONTRIBUTING.md):

- **Open-Source Copyleft (GNU AGPLv3):** Free for anyone to reuse and modify, provided that **all distributed or web-hosted modifications remain open-source under GNU AGPLv3** with full source code (Sections 5 & 13). You do not need to sign a clickwrap agreement merely to run an unmodified copy (Section 9).
- **Zero CV Data Collection & One-Click Erasure:** All personal data and exported files remain strictly on your device (`127.0.0.1`), EXIF/GPS photo metadata is stripped on export, and local browser drafts can be wiped anytime via **Reset / Hapus Data Lokal**.
- **Provided "AS IS" (Sections 15 & 16):** Distributed free of charge without warranty of any kind and with no guarantee of specific ATS or hiring outcomes. Always verify release SHA-256 digests and back up your CV files.
