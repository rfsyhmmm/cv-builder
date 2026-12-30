# Security Policy

## Local Security Model

**ATS CV Builder** runs strictly as a local loopback web application (`127.0.0.1`) with:
- Debug mode and reloader disabled by default (`debug=False`).
- `Host` and same-origin/same-port `Origin` validation to defend against DNS rebinding and cross-site request forgery (CSRF).
- Defense-in-depth HTTP headers (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and `Cache-Control: no-store` on `/api/*`).
- Bounded payload size (`8 MB`), bounded Pillow photo decoding (`<= 4096px`, `<= 16M` pixels), explicit EXIF/GPS metadata stripping, and zero outbound network requests from the running app.
- Isolated local `.venv` with `--no-cache-dir` (zero modifications to Windows Registry, Startup, System PATH, or global Python).

## User Caution for Untrusted `.json` Files

Only import `.json` CV files that you created yourself or obtained from a trusted source. All imported fields and photo data URLs are strictly sanitized before rendering, and sensitive drafts on shared computers can be wiped in one click via **Reset / Hapus Data Lokal**.

## Verifying Official Downloads

Only download release archives from the official repository:
- https://github.com/rfsyhmmm/cv-builder/releases

You can compare the downloaded ZIP's SHA-256 checksum against the digest shown on the GitHub Release asset before extracting.

## Reporting a Vulnerability

If you discover a security or privacy issue, please report it privately via **GitHub Security Advisories** ("Report a vulnerability" under the Security tab of `https://github.com/rfsyhmmm/cv-builder`) or open an issue without exposing sensitive user data.
