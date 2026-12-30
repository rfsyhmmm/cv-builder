# Contributing to ATS CV Builder

Thank you for your interest in improving **ATS CV Builder**.

## License Agreement (GNU AGPLv3)

This project is licensed under **GNU AGPLv3 or later** ([LICENSE](LICENSE)). Any contributions you submit are licensed under the same GNU AGPLv3 terms (inbound = outbound). Remember to include the 2-line SPDX header at the top of any new source files:

```python
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 <Your Name or Handle> - See LICENSE for full GNU AGPLv3 terms.
```

## Design Principles

1. **100% Offline & Zero Telemetry:** Never add external CDNs, remote fonts, or tracking scripts inside `app.py` or `static/*`.
2. **Zero Frontend Build Step:** Keep `static/*` pure vanilla HTML/CSS/JS so anyone can inspect or modify it without Node/npm/Webpack.
3. **Low-Spec Friendly (2015-2018 Hardware):** Keep memory footprint tiny, avoid heavy GPU blurs (`backdrop-filter`), debounce typing renders/storage writes, and test at `1366x768`.
4. **ASCII Hyphens Only:** Never introduce em-dashes or en-dashes in UI text, exports, or docs - use plain `-`.
5. **No Personal Data or Third-Party Brand Names:** Use strictly synthetic dummy profiles in tests, presets, and screenshots.

## Project Structure

- `app.py` - Hardened Flask loopback server (`127.0.0.1`), security guards, and export API routes.
- `exporters/common.py` - Shared text sanitization (XML control chars, dashes, WinAnsi), layout defaults, and 12-column grid row packing.
- `exporters/pdf_exporter.py` - Vector text-searchable ReportLab PDF generator (`BaseDocTemplate`, 0pt frame padding).
- `exporters/docx_exporter.py` - Native `python-docx` generator (tab stops, 0 layout tables on photo-free formats).
- `exporters/image_utils.py` - Safe bounded portrait cropper with EXIF/GPS stripping and JPEG optimization.
- `static/index.html`, `static/app.js`, `static/presets.js`, `static/tour.js` - Vanilla frontend editor, 1:1 A4/Letter canvas, 10 industry presets, and interactive tour.
- `tests/` - Automated export, alignment, security, and API regression tests.

## Running Tests Locally

Run `start.bat` (Windows) or `./start.sh` (macOS/Linux) once to set up `.venv`, then execute:

```powershell
# Windows
.venv\Scripts\python.exe -m unittest discover -s tests -v
```

```bash
# macOS / Linux
.venv/bin/python -m unittest discover -s tests -v
```
