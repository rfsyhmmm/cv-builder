<div align="center">

# ATS CV Builder

**Aplikasi Pembuat CV ATS Formal 100% Offline & Privat**  
5 Layout Formal · 10 Preset Bidang Pekerjaan · Custom Grid 12-Kolom · Export PDF Searchable & DOCX Native

<p>
  <a href="https://github.com/rfsyhmmm/cv-builder/releases"><img src="https://img.shields.io/github/downloads/rfsyhmmm/cv-builder/total?style=flat-square&color=2563eb&label=Total%20Unduhan" alt="Total Unduhan" /></a>
  <a href="https://github.com/rfsyhmmm/cv-builder/releases/latest"><img src="https://img.shields.io/github/v/release/rfsyhmmm/cv-builder?style=flat-square&color=059669&label=Rilis" alt="Rilis Terbaru" /></a>
  <a href="https://github.com/rfsyhmmm/cv-builder/stargazers"><img src="https://img.shields.io/github/stars/rfsyhmmm/cv-builder?style=flat-square&color=0f172a&label=Stars" alt="Stars" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Lisensi-AGPL%20v3-475569?style=flat-square" alt="Lisensi GNU AGPLv3" /></a>
</p>

<p>
  <strong>Bahasa:</strong>
  <a href="README.md">English</a> · <code>Bahasa Indonesia</code>
</p>

<p>
  <a href="#deskripsi">Deskripsi</a> ·
  <a href="#tangkapan-layar">Tangkapan Layar</a> ·
  <a href="#fitur">Fitur</a> ·
  <a href="#instalasi">Instalasi</a> ·
  <a href="#bidang-pekerjaan">Bidang Pekerjaan</a> ·
  <a href="#privasi-dan-ketentuan">Privasi &amp; Ketentuan</a> ·
  <a href="https://rfsyhmmm.github.io/cv-builder/">Halaman Panduan</a>
</p>

</div>

---

## Deskripsi

**ATS CV Builder** adalah aplikasi web lokal ringan untuk menyusun CV ATS formal yang rapi dan lolos screening internasional maupun Indonesia - berjalan 100% di komputer Anda tanpa mengunggah data pribadi ke server mana pun.

Setiap hasil ekspor menghasilkan:
- **PDF Searchable (`.pdf`)** berbasis vektor teks murni (*selectable & searchable*, bukan gambar/screenshot) dengan rata kiri-kanan 0pt presisi.
- **Word Native (`.docx`)** berbasis paragraf bersih dan *right tab-stop* (0 tabel pada 4 format ATS tanpa foto), siap diedit ulang di Word maupun diunggah ke penyunting dokumen cloud.

![Editor Split-Screen dan Live Preview A4](docs/screenshots/preview-main.png)

---

## Tangkapan Layar

<details open>
<summary><strong>1. Editor Split-Screen &amp; Live Preview A4 / Letter</strong></summary>
<br />

![Editor Split-Screen dan Live Preview A4](docs/screenshots/preview-main.png)

</details>

<details>
<summary><strong>2. Custom Section &amp; Grid Proporsional 12-Kolom (4|4|4)</strong></summary>
<br />

![Custom Section Grid 12-Kolom](docs/screenshots/preview-custom-grid.png)

</details>

<details>
<summary><strong>3. Panduan Interaktif Beranimasi (?)</strong></summary>
<br />

![Panduan Interaktif Beranimasi](docs/screenshots/preview-guide.png)

</details>

---

## Fitur

| Fitur | Keterangan |
| :--- | :--- |
| **5 Layout Formal** | `Classic`, `Academic`, `Compact Tech`, `Hybrid` (tanpa foto), serta `ID Photo` (dengan upload foto profil 3x4 otomatis *center-crop*). |
| **10 Preset Bidang Pekerjaan** | Cari bidang Anda untuk mengatur layout, toggle section, serta section khusus otomatis - atau muat mockup contoh sintetis dalam 1 klik. |
| **Toggle & Urutan Section Dinamis** | Nyalakan/matikan section mana pun (misal matikan *Work Experience* bagi mahasiswa) dan drag-and-drop untuk mengatur urutan section. |
| **Custom Section & Grid 12-Kolom** | Mode Vertikal atau Horizontal (`12`, `6\|6`, `8\|4`, `4\|4\|4`, `3\|3\|3\|3`) dengan drag-and-drop blok dan atribut custom `Label: Nilai`. |
| **Kanvas A4 / Letter Presisi** | Ukuran kanvas 1:1 sesuai fisik `A4` & `US Letter` lengkap dengan garis batas halaman otomatis untuk mendeteksi lintas halaman. |
| **Edit Langsung di Kanvas** | Aktifkan toggle `Edit Canvas` untuk mengedit langsung di lembar CV dengan sinkronisasi dua arah ke form kiri. |
| **Panduan Interaktif (`?`)** | Tour animasi transparan dengan spotlight untuk pengguna baru, bisa dibuka ulang kapan saja dari navigasi atas. |
| **Privasi Offline & Backup JSON** | Berjalan 100% lokal (`http://127.0.0.1:8788`). Simpan/Muat `.json` kapan saja dengan nama file ekspor kustom. |

---

## Instalasi

Setup hanya butuh **kurang dari 5 klik** - seluruh paket library terpasang otomatis pada pembukaan pertama.

> **Prasyarat:** [Python 3.10+](https://www.python.org/downloads/) sudah terpasang (centang *"Add Python to PATH"* saat instalasi di Windows).

<details open>
<summary><strong>Windows (3 Langkah - Disarankan)</strong></summary>

1. Unduh ZIP rilis resmi: [**Download ZIP Terbaru**](https://github.com/rfsyhmmm/cv-builder/releases/latest/download/cv-builder-v1.0.0.zip) lalu klik kanan **Extract All**.
2. Buka folder hasil ekstrak dan klik dua kali **`start.bat`** *(otomatis membuat `.venv` terisolasi di dalam folder aplikasi dan memasang paket pada pembukaan pertama)*.
3. Browser otomatis membuka **`http://127.0.0.1:8788`**.

> **Catatan Keamanan:** `start.bat` adalah skrip teks transparan yang bisa Anda periksa lewat Notepad sebelum dijalankan. Paket dipasang terisolasi di `.venv` lokal (tidak mengubah Python global) dan server hanya berjalan di `127.0.0.1` (localhost). Jika muncul peringatan Windows SmartScreen pada file unduhan baru, klik **More info -> Run anyway**.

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
<summary><strong>Uninstall / Pembersihan Total</strong></summary>

Aplikasi ini 100% portabel dan **tidak pernah menulis apa pun ke Windows Registry, Startup, System PATH, Python global, maupun cache pip** (`--no-cache-dir`).

1. Tutup jendela aplikasi yang sedang berjalan.
2. *(Opsional)* Klik dua kali **`uninstall.bat`** (Windows) atau jalankan `./uninstall.sh` (macOS/Linux) untuk membersihkan `.venv` dan `__pycache__` lokal tanpa menyentuh file CV Anda maupun konfigurasi sistem.
3. Hapus folder `cv-builder` seperti biasa (klik kanan -> Delete).

</details>

<details>
<summary><strong>Menjalankan Pengujian Otomatis</strong></summary>

```powershell
# Windows (memakai .venv lokal terisolasi)
.venv\Scripts\python.exe -m unittest discover -s tests -v
```

```bash
# macOS / Linux
.venv/bin/python -m unittest discover -s tests -v
```

</details>

---

## Bidang Pekerjaan

Dropdown pencarian bawaan langsung menyesuaikan layout dan section khusus yang umum dipakai pada tiap bidang:

- **Software, IT & Data** - `Projects`, `Technical Skills`, `Certifications`
- **Finance, Accounting & Consulting** - `Education`, `Selected Deal & Advisory Experience`, `Licenses`
- **Engineering & Manufacturing** - `Technical Projects`, `Safety Standards & Technical Licenses` (`6|6`)
- **Healthcare & Clinical** - `Licenses & Registrations` (`6|6`), `Clinical Rotations`
- **Academia, Research & Science** - `Research Experience`, `Publications & Conferences`, `Teaching`
- **Product, Marketing & Creative** - `Core Competencies`, `Key Impact & Campaign Highlights` (`4|4|4`)
- **Business, Operations & HR** - `Operational Achievements` (`4|4|4`), `Certifications`
- **Legal & Compliance** - `Bar Admissions & Licenses`, `Representative Matters`
- **Education & Teaching** - `Teaching Credentials` (`6|6`), `Volunteering`, `Awards`
- **Fresh Graduate / Mahasiswa & Magang** - `Education` di atas, `Projects`, `Organizations`, `Volunteering` (`Work Experience` OFF)

---

## Privasi & Ketentuan

Baca lengkap di [**Pemberitahuan Privasi & Penafian**](PRIVACY.md#bahasa-indonesia) ([versi web](https://rfsyhmmm.github.io/cv-builder/privacy.html?lang=id)), [**Lisensi GNU AGPLv3**](LICENSE), [**Kebijakan Keamanan**](SECURITY.md), dan [**Panduan Kontribusi**](CONTRIBUTING.md):

- **Open-Source Copyleft (GNU AGPLv3):** Bebas digunakan ulang dan dimodifikasi siapa saja, dengan syarat **seluruh hasil modifikasi (baik didistribusikan maupun di-hosting online) wajib tetap di-open-source-kan di bawah GNU AGPLv3** beserta kode sumber lengkapnya (Pasal 5 & 13). Tidak diperlukan persetujuan klik sekadar untuk menjalankan salinan asli (Pasal 9).
- **Nol Pengumpulan Data CV & Hapus 1-Klik:** Seluruh data pribadi dan hasil ekspor diproses 100% lokal di perangkat Anda (`127.0.0.1`), metadata EXIF/GPS foto dihapus saat ekspor, dan draf browser dapat dihapus kapan saja lewat tombol **Reset / Hapus Data Lokal**.
- **Disediakan "Sebagaimana Adanya" (AS-IS, Pasal 15 & 16):** Gratis tanpa garansi apa pun dan tanpa jaminan kelulusan ATS atau penerimaan kerja. Pastikan selalu memeriksa checksum SHA-256 pada rilis resmi dan menyimpan cadangan file CV Anda.
