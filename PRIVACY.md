# Privacy Notice, Terms & Disclaimer / Pemberitahuan Privasi & Penafian

**Last Updated / Terakhir Diperbarui:** December 30, 2026  
**Project / Proyek:** ATS CV Builder (`rfsyhmmm/cv-builder`)  
**License / Lisensi:** [GNU AGPLv3 or later](LICENSE)  
**Security / Keamanan:** [SECURITY.md](SECURITY.md)

> **Language:** [English](#english) · [Bahasa Indonesia](#bahasa-indonesia)

---

<a id="english"></a>
## English

This document explains how **ATS CV Builder** ("the Software") handles privacy, defines the separation of responsibilities under data protection laws (including **Indonesia Law No. 27/2022 - UU PDP** and **GDPR**), and summarizes the legal disclaimers accompanying the [GNU AGPLv3 License](LICENSE).

> **GNU AGPLv3 Notice (Sections 7 & 9):** You are not required to accept GNU AGPLv3 merely to receive or run an unmodified copy of this Software. Modifying, propagating, distributing, or hosting the Software over a network is governed strictly by [GNU AGPLv3](LICENSE) (including Sections 5, 13, 15, and 16). Nothing in this document adds further restrictions beyond GNU AGPLv3.

### 1. Privacy Notice & Data Controller Role (Zero CV Data Collection)

1. **100% Local Offline Processing**  
   All personal information, resume/CV contents, profile photos, JSON backups, and exported PDF/DOCX files are processed strictly on your own device via a local loopback server (`127.0.0.1`). The author/maintainer has zero access to your CV data and never collects, transmits, logs, stores, analyzes, or sells any personal information entered into the Software.
2. **Data Controller Separation (UU PDP Pasal 2 & GDPR Art. 2/4)**  
   Because the Software executes entirely offline on your own hardware, the project author is **neither a Data Controller (*Pengendali Data Pribadi*) nor a Data Processor (*Prosesor Data Pribadi*)** for your local resume data. You exercise sole personal/household control over your files. Any third party who hosts a modified AGPLv3 version online assumes sole legal responsibility as Data Controller for their hosted service.
3. **Local Browser Storage (`localStorage`) & One-Click Erasure**  
   Temporary drafts and tour preferences are saved locally in your browser scoped strictly to `127.0.0.1`. On personal or shared computers, you can erase all local browser drafts in one click using **Reset / Hapus Data Lokal** inside the app or via your browser's Site Data settings.
4. **Zero Embedded Telemetry & Metadata Stripping**  
   The local application (`app.py` and `static/*`) contains no analytics SDKs, no tracking pixels, no external fonts/CDNs, and no outbound network calls. Uploaded profile photos are re-encoded locally with EXIF/GPS metadata stripped before export.
5. **Third-Party Infrastructure (Distribution & Documentation Only)**  
   - **Currently Active Outside the Local App:**
     - **GitHub & GitHub Pages** (`github.com`, `github.io`, `api.github.com`): Hosts source code, release ZIP downloads, aggregate download counters, stars, and repository traffic statistics under the [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
     - **Shields.io** (`img.shields.io`, proxied via GitHub Camo): Renders live version/download/star/license badges in repository README files.
     - **Python Package Index (PyPI)**: Used only during first-time setup (`start.bat` / `start.sh`) to download four open-source packages (`flask`, `reportlab`, `python-docx`, `Pillow`) into an isolated local `.venv` with `--no-cache-dir`.
   - **Currently Disabled / Optional:** Landing page analytics (GoatCounter) is commented out and **disabled by default**.

### 2. User Responsibilities

1. **Official Source Verification:** Download the Software only from the official repository (`https://github.com/rfsyhmmm/cv-builder/releases`) and verify the SHA-256 digest shown on the release page. The maintainer is not responsible for modified copies redistributed by third parties.
2. **Backups & Document Verification:** You are solely responsible for backing up your `.json`, `.pdf`, and `.docx` files and verifying the accuracy, formatting, privacy, and legality of all documents you create or submit under applicable law.
3. **Local Device & Untrusted JSON Caution:** Maintaining Python, OS security, antivirus settings, and only importing trusted `.json` files remain your own responsibility.

### 3. Open-Source Copyleft, No Warranty ("AS IS") & Limitation of Liability

1. **GNU AGPLv3 Copyleft (Sections 5 & 13):** Anyone may reuse and modify this Software under [GNU AGPLv3](LICENSE), provided that any distributed or network-hosted modified version is also released as open-source under GNU AGPLv3 with full corresponding source code.
2. **Provided "AS IS" (Section 15):** The Software is provided free of charge **"AS IS"**, without warranty of any kind, express or implied, including merchantability, fitness for a particular purpose, error-free rendering, or non-infringement.
3. **No Hiring or ATS Guarantee:** Applicant Tracking Systems vary across employers. The author makes **no guarantee** that using the Software will pass every ATS check, secure interviews, or result in employment.
4. **Limitation of Liability (Section 16):** To the maximum extent permitted by applicable law, **in no event shall the author, copyright holder, or contributors be liable** for any direct, indirect, incidental, special, exemplary, consequential, or punitive damages - including loss of data or files, loss of opportunity, or device/configuration issues - arising from downloading, installing, running, uninstalling, or relying upon the Software or its exports.

### 4. Contact

For privacy, licensing, or security questions, please open an issue or private Security Advisory at `https://github.com/rfsyhmmm/cv-builder` (see [SECURITY.md](SECURITY.md)).

---

<a id="bahasa-indonesia"></a>
## Bahasa Indonesia

Dokumen ini menjelaskan cara kerja privasi **ATS CV Builder** ("Perangkat Lunak"), pemisahan peran tanggung jawab sesuai regulasi pelindungan data (termasuk **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi / UU PDP** dan **GDPR**), serta penafian hukum yang menyertai [Lisensi GNU AGPLv3](LICENSE).

> **Pemberitahuan GNU AGPLv3 (Pasal 7 & 9):** Anda tidak diwajibkan menyetujui lisensi hanya untuk menerima atau menjalankan salinan asli yang tidak dimodifikasi. Modifikasi, distribusi ulang, atau penyediaan layanan jaringan tunduk sepenuhnya pada [GNU AGPLv3](LICENSE) (termasuk Pasal 5, 13, 15, dan 16). Tidak ada ketentuan dalam dokumen ini yang menambahkan pembatasan baru di luar GNU AGPLv3.

### 1. Pemberitahuan Privasi & Peran Pengendali Data (Nol Pengumpulan Data CV)

1. **Pemrosesan 100% Lokal & Offline**  
   Seluruh data pribadi, isi CV/resume, foto profil, cadangan JSON, serta hasil ekspor PDF/DOCX diproses sepenuhnya di perangkat Anda sendiri melalui server lokal (`127.0.0.1`). Pembuat/pengelola proyek tidak memiliki akses ke data CV Anda dan tidak pernah mengumpulkan, mengirim, mencatat, menyimpan, menganalisis, maupun menjual informasi pribadi apa pun.
2. **Pemisahan Peran Pengendali Data (UU PDP Pasal 2 & GDPR Art. 2/4)**  
   Karena Perangkat Lunak berjalan sepenuhnya offline di komputer Anda sendiri, pembuat proyek **bukanlah Pengendali Data Pribadi maupun Prosesor Data Pribadi** atas data CV lokal Anda. Kendali penuh berada pada Anda sendiri sebagai penggunaan pribadi. Pihak ketiga mana pun yang meng-hosting versi modifikasi AGPLv3 secara online memikul tanggung jawab hukum penuh sebagai Pengendali Data atas layanannya sendiri.
3. **Penyimpanan Lokal Browser (`localStorage`) & Penghapusan 1-Klik**  
   Draf sementara dan preferensi panduan disimpan secara lokal di browser Anda (terbatas pada `127.0.0.1`). Jika memakai komputer pribadi maupun bersama, Anda dapat menghapus seluruh draf lokal dalam 1 klik lewat tombol **Reset / Hapus Data Lokal** di dalam aplikasi atau lewat pengaturan *Site Data* browser.
4. **Tanpa Telemetri & Pembersihan Metadata Foto**  
   Aplikasi lokal (`app.py` dan `static/*`) tidak memiliki SDK analitik, piksel pelacak, font/CDN eksternal, maupun panggilan jaringan keluar. Foto profil yang diunggah diproses ulang secara lokal dengan metadata EXIF/GPS dihapus otomatis sebelum ekspor.
5. **Infrastruktur Pihak Ketiga (Khusus Distribusi & Dokumentasi)**  
   - **Aktif di Luar Aplikasi Lokal:**
     - **GitHub & GitHub Pages** (`github.com`, `github.io`, `api.github.com`): Hosting kode sumber, file rilis ZIP, penghitung unduhan agregat, stars, dan statistik kunjungan sesuai [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
     - **Shields.io** (`img.shields.io`, diproksi GitHub Camo): Menampilkan badge jumlah unduhan, versi, stars, dan lisensi di halaman README.
     - **Python Package Index (PyPI)**: Hanya dipakai saat setup pertama (`start.bat` / `start.sh`) untuk mengunduh 4 paket open-source (`flask`, `reportlab`, `python-docx`, `Pillow`) ke `.venv` terisolasi dengan `--no-cache-dir`.
   - **Nonaktif / Opsional:** Analitik halaman panduan (GoatCounter) berstatus komentar/**nonaktif secara default**.

### 2. Tanggung Jawab Pengguna

1. **Verifikasi Sumber Resmi:** Unduh Perangkat Lunak hanya dari repositori resmi (`https://github.com/rfsyhmmm/cv-builder/releases`) dan periksa checksum SHA-256 yang tercantum di halaman rilis. Pengelola tidak bertanggung jawab atas versi modifikasi yang disebarkan pihak ketiga.
2. **Cadangan & Pemeriksaan Mandiri:** Anda bertanggung jawab penuh menyimpan cadangan file `.json`, `.pdf`, dan `.docx`, serta memastikan keakuratan, tata letak, privasi, dan keabsahan seluruh dokumen yang Anda buat atau kirimkan sesuai hukum yang berlaku.
3. **Keamanan Perangkat & Kehati-hatian File `.json`:** Menjaga Python, keamanan sistem operasi, antivirus, dan hanya mengimpor file `.json` dari sumber tepercaya sepenuhnya menjadi tanggung jawab Anda sendiri.

### 3. Copyleft Open-Source, Tanpa Garansi ("AS-IS") & Batasan Tanggung Jawab

1. **GNU AGPLv3 Copyleft (Pasal 5 & 13):** Siapa saja bebas menggunakan ulang dan memodifikasi Perangkat Lunak ini di bawah [GNU AGPLv3](LICENSE), dengan syarat setiap hasil modifikasi yang didistribusikan ulang maupun di-hosting sebagai layanan web/online wajib tetap di-open-source-kan di bawah GNU AGPLv3 beserta kode sumber lengkapnya.
2. **Disediakan "Sebagaimana Adanya" (Pasal 15):** Perangkat Lunak disediakan secara gratis **"SEBAGAIMANA ADANYA" (AS-IS)** tanpa garansi apa pun, baik tersurat maupun tersirat, termasuk kelayakan pakai, kesesuaian tujuan tertentu, bebas bug, atau bebas pelanggaran hak pihak ketiga.
3. **Tanpa Jaminan Lolos ATS atau Diterima Kerja:** Setiap perusahaan memakai sistem ATS dan kriteria seleksi yang berbeda. Pembuat proyek **tidak menjamin** CV Anda pasti lolos semua sistem ATS, mendapat panggilan wawancara, atau diterima bekerja.
4. **Batasan Tanggung Jawab (Pasal 16):** Sejauh diizinkan maksimal oleh hukum yang berlaku, **dalam keadaan apa pun pembuat, pemegang hak cipta, maupun kontributor tidak bertanggung jawab** atas segala kerugian langsung, tidak langsung, insidental, khusus, konsekuensial, maupun punitif - termasuk kehilangan data/file, hilangnya peluang kerja, atau gangguan perangkat/konfigurasi komputer - yang timbul dari pengunduhan, pemasangan, penggunaan, penghapusan (*uninstall*), atau ketergantungan pada Perangkat Lunak beserta hasil ekspornya.

### 4. Kontak

Untuk pertanyaan privasi, lisensi, atau pelaporan celah keamanan, silakan buka *Issues* atau *Security Advisories* secara privat di `https://github.com/rfsyhmmm/cv-builder` (lihat [SECURITY.md](SECURITY.md)).
