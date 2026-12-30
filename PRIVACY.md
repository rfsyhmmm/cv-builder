# Privacy Policy, Terms of Use & Disclaimer / Kebijakan Privasi & Ketentuan Penggunaan

**Last Updated / Terakhir Diperbarui:** December 30, 2026  
**Project / Proyek:** ATS CV Builder (`rfsyhmmm/cv-builder`)  
**License / Lisensi:** [GNU AGPLv3](LICENSE)

> **Language:** [English](#english) · [Bahasa Indonesia](#bahasa-indonesia)

---

<a id="english"></a>
## English

By downloading, extracting, installing, accessing, or running **ATS CV Builder** ("the Software") or visiting its documentation pages, you confirm that you have read, understood, and agreed to this Privacy Policy, these Terms of Use, and the accompanying [GNU AGPLv3 License](LICENSE). If you do not agree with any part of these terms, please stop using and delete the Software immediately.

### 1. Privacy Policy (Zero Data Collection by the Software)

1. **100% Local Offline Processing**  
   All personal information, resume/CV contents, profile photos, JSON backups, and exported PDF/DOCX documents are processed strictly on your own device via a local loopback server (`127.0.0.1`). The author/maintainer has zero access to your CV data and never collects, transmits, logs, stores, analyzes, or sells any personal information entered into the Software.
2. **Local Browser Storage (`localStorage`)**  
   The Software stores temporary draft state and onboarding guide preferences inside your browser's local storage scoped strictly to `127.0.0.1`. This data never leaves your computer and can be cleared at any time through your browser settings.
3. **Zero Embedded Telemetry**  
   The local application (`app.py` and `static/*`) contains no analytics SDKs, no tracking pixels, no crash reporters, and no background network calls.
4. **Third-Party Infrastructure & Distribution Services**  
   While the local application itself is strictly offline, external platforms used to host or set up the Software operate under their own independent privacy policies:
   - **GitHub & GitHub Pages** (`github.com`, `github.io`, `api.github.com`): Hosts source code, release ZIP downloads, aggregate download counters, stars, and repository traffic statistics under the [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
   - **Python Package Index (PyPI)**: During first-time setup only, `start.bat` / `start.sh` installs four open-source packages (`flask`, `reportlab`, `python-docx`, `Pillow`) inside a local `.venv` folder with `--no-cache-dir` under PyPI's policies.
   - **Optional Privacy-Friendly Landing Page Counters**: Aggregate, non-personally-identifiable visit or download counts may be displayed on the public project website to measure project utility. No personal CV content is ever involved.

### 2. Terms of Use & User Responsibilities

1. **Official Source Verification**  
   You are solely responsible for ensuring you downloaded the Software from the official repository (`https://github.com/rfsyhmmm/cv-builder`). The maintainer is not responsible for modified, tampered, or redistributed copies obtained from third-party sources.
2. **Data Backup & Export Verification**  
   You are solely responsible for saving backups of your `.json`, `.pdf`, and `.docx` files and for carefully reviewing every exported document (formatting, spelling, personal data accuracy, privacy redactions) before submitting it to any employer, recruiter, or third party.
3. **Local Environment & Device Security**  
   Running local scripts (`start.bat`, `start.sh`, `uninstall.bat`, `uninstall.sh`) and maintaining Python, antivirus settings, operating system security, and local file backups on your device remain entirely your responsibility.
4. **Lawful & Honest Use**  
   You agree not to use the Software to create fraudulent credentials, falsified documents, or unlawful content.

### 3. No Warranty ("AS IS") & No Hiring Guarantee

1. **Provided "AS IS"**  
   In accordance with [GNU AGPLv3](LICENSE) (Sections 15 and 16), the Software is provided free of charge **"AS IS"**, without warranty of any kind, express or implied, including but not limited to warranties of merchantability, fitness for a particular purpose, uninterrupted operation, error-free rendering, or non-infringement.
2. **Open-Source Copyleft & Reuse Requirement**  
   Anyone is free to use, study, modify, and redistribute the Software under [GNU AGPLv3](LICENSE). However, **any modified version that you distribute or host as a network/web service MUST also be released as open-source under GNU AGPLv3** with full corresponding source code (Sections 5 and 13), preventing closed-source proprietary lock-in.
3. **No Guarantee of ATS Screening or Employment Outcomes**  
   Although layouts are engineered following widely recognized ATS-friendly practices, Applicant Tracking Systems vary across companies and vendors. The author makes **no guarantee** that using the Software will pass every ATS parser, generate interviews, or result in job offers.

### 4. Limitation of Liability & Release

To the maximum extent permitted by applicable law, **in no event shall the author, copyright holder, or contributors be liable** for any direct, indirect, incidental, special, exemplary, consequential, or punitive damages - including without limitation loss of data, loss of files, loss of employment or business opportunity, device or configuration issues, downtime, or any other pecuniary or non-pecuniary loss - arising out of or in any way connected with downloading, installing, running, uninstalling, or relying upon the Software or its exported documents, even if advised of the possibility of such damages.

Your sole and exclusive remedy for dissatisfaction with the Software is to stop using it and remove its folder from your device.

### 5. Changes to This Policy

This document may be updated periodically to reflect updates to the Software. Continued use of newer versions constitutes acceptance of the revised terms.

---

<a id="bahasa-indonesia"></a>
## Bahasa Indonesia

Dengan mengunduh, mengekstrak, memasang, mengakses, atau menjalankan **ATS CV Builder** ("Perangkat Lunak") maupun mengunjungi halaman dokumentasinya, Anda menyatakan telah membaca, memahami, dan menyetujui Kebijakan Privasi ini, Ketentuan Penggunaan, serta [Lisensi GNU AGPLv3](LICENSE) yang menyertainya. Jika Anda tidak menyetujui bagian mana pun dari ketentuan ini, harap hentikan penggunaan dan hapus Perangkat Lunak dari perangkat Anda.

### 1. Kebijakan Privasi (Nol Pengumpulan Data oleh Aplikasi)

1. **Pemrosesan 100% Lokal & Offline**  
   Seluruh data pribadi, isi CV/resume, foto profil, cadangan JSON, serta hasil ekspor PDF/DOCX diproses sepenuhnya di komputer Anda sendiri melalui server lokal (`127.0.0.1`). Pembuat/pengelola proyek tidak memiliki akses ke data CV Anda serta tidak pernah mengumpulkan, mengirim, mencatat, menyimpan, menganalisis, maupun menjual informasi pribadi apa pun yang Anda masukkan ke dalam Perangkat Lunak.
2. **Penyimpanan Lokal Browser (`localStorage`)**  
   Perangkat Lunak menyimpan draf sementara dan preferensi panduan langsung di `localStorage` browser Anda (terbatas pada origin lokal `127.0.0.1`). Data ini tidak pernah keluar dari perangkat Anda dan dapat dihapus kapan saja melalui pengaturan browser.
3. **Tanpa Telemetri Tertanam**  
   Aplikasi lokal (`app.py` dan `static/*`) tidak menyertakan SDK analitik, piksel pelacak, pelapor error otomatis, maupun pengiriman data latar belakang ke internet.
4. **Layanan Pihak Ketiga (Khusus Distribusi & Instalasi)**  
   Meskipun aplikasi lokal berjalan 100% offline, platform eksternal yang digunakan untuk mengunduh atau menyiapkan paket tunduk pada kebijakan privasi masing-masing penyedia:
   - **GitHub & GitHub Pages** (`github.com`, `github.io`, `api.github.com`): Menyediakan hosting kode sumber, file rilis ZIP, penghitung jumlah unduhan agregat, stars, dan statistik kunjungan repositori sesuai [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
   - **Python Package Index (PyPI)**: Hanya saat setup pertama kali, `start.bat` / `start.sh` mengunduh 4 paket open-source (`flask`, `reportlab`, `python-docx`, `Pillow`) ke folder `.venv` terisolasi dengan `--no-cache-dir` sesuai kebijakan PyPI.
   - **Statistik Agregat Halaman Panduan**: Halaman dokumentasi publik dapat menampilkan angka agregat non-pribadi (seperti total unduhan rilis atau jumlah kunjungan halaman) untuk mengukur kebermanfaatan proyek. Tidak ada data CV pribadi yang pernah terlibat.

### 2. Ketentuan Penggunaan & Tanggung Jawab Pengguna

1. **Verifikasi Sumber Resmi**  
   Anda bertanggung jawab penuh memastikan Perangkat Lunak diunduh langsung dari repositori resmi (`https://github.com/rfsyhmmm/cv-builder`). Pengelola tidak bertanggung jawab atas salinan yang telah dimodifikasi atau disebarluaskan ulang oleh pihak ketiga.
2. **Cadangan Data & Pemeriksaan Hasil Ekspor**  
   Anda bertanggung jawab penuh menyimpan salinan cadangan file `.json`, `.pdf`, dan `.docx` Anda serta memeriksa kembali seluruh isi, tata letak, ejaan, dan kerahasiaan data sebelum mengirimkan CV ke perusahaan, rekruter, atau pihak mana pun.
3. **Keamanan Perangkat & Lingkungan Lokal**  
   Menjalankan skrip lokal (`start.bat`, `start.sh`, `uninstall.bat`, `uninstall.sh`) serta menjaga instalasi Python, antivirus, keamanan sistem operasi, dan cadangan file pada perangkat Anda sepenuhnya merupakan tanggung jawab Anda sendiri.
4. **Penggunaan yang Sah & Jujur**  
   Anda setuju untuk tidak menggunakan Perangkat Lunak untuk membuat dokumen palsu, kredensial fiktif, atau aktivitas yang melanggar hukum.

### 3. Penafian Garansi ("Sebagaimana Adanya" / AS-IS) & Tanpa Jaminan Rekrutmen

1. **Disediakan "Sebagaimana Adanya" (AS-IS)**  
   Sesuai dengan [Lisensi GNU AGPLv3](LICENSE) (Pasal 15 dan 16), Perangkat Lunak ini disediakan secara gratis **"SEBAGAIMANA ADANYA" (AS-IS)** tanpa garansi apa pun, baik tersurat maupun tersirat, termasuk namun tidak terbatas pada garansi kelayakan pakai, kesesuaian untuk tujuan tertentu, operasi tanpa gangguan, bebas bug, atau bebas pelanggaran hak pihak ketiga.
2. **Aturan Open-Source Copyleft (Wajib Terbuka untuk Modifikasi)**  
   Siapa saja bebas menggunakan, mempelajari, memodifikasi, dan membagikan ulang Perangkat Lunak ini di bawah [GNU AGPLv3](LICENSE). Namun, **setiap hasil modifikasi yang didistribusikan ulang maupun di-hosting sebagai layanan web/online WAJIB tetap di-open-source-kan di bawah GNU AGPLv3** beserta kode sumber lengkapnya (Pasal 5 dan 13), sehingga tidak dapat diklaim atau dikunci menjadi produk tertutup.
3. **Tanpa Jaminan Lolos ATS atau Diterima Kerja**  
   Meskipun layout dirancang mengikuti praktik umum yang ramah ATS, setiap perusahaan menggunakan sistem ATS dan kriteria seleksi yang berbeda-beda. Pembuat proyek **tidak memberikan jaminan** bahwa penggunaan Perangkat Lunak ini pasti meloloskan CV di semua mesin ATS, menghasilkan panggilan wawancara, atau menjamin penerimaan kerja.

### 4. Batasan Tanggung Jawab (Limitation of Liability)

Sejauh diizinkan secara maksimal oleh hukum yang berlaku, **dalam keadaan apa pun pembuat, pemegang hak cipta, maupun kontributor tidak bertanggung jawab** atas segala kerugian langsung, tidak langsung, insidental, khusus, konsekuensial, maupun punitif - termasuk namun tidak terbatas pada kehilangan data, kehilangan file, hilangnya peluang kerja/bisnis, gangguan perangkat atau konfigurasi komputer, maupun kerugian materiil dan immateriil lainnya - yang timbul dari atau berkaitan dengan pengunduhan, pemasangan, penggunaan, penghapusan (*uninstall*), atau ketergantungan pada Perangkat Lunak beserta dokumen hasil ekspornya, meskipun telah diberitahu mengenai kemungkinan kerugian tersebut.

Satu-satunya upaya penyelesaian jika Anda tidak puas dengan Perangkat Lunak adalah menghentikan penggunaannya dan menghapus folder aplikasi dari perangkat Anda.

### 5. Perubahan Kebijakan

Dokumen ini dapat diperbarui sewaktu-waktu seiring pembaruan Perangkat Lunak. Penggunaan versi terbaru secara berkelanjutan dianggap sebagai persetujuan Anda terhadap ketentuan yang diperbarui.
