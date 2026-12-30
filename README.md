# ATS CV Builder

Aplikasi web lokal offline untuk membuat CV ATS formal dengan 5 pilihan layout (Classic, Academic, Compact Tech, Hybrid, ID Photo) dan preset otomatis untuk 10 bidang pekerjaan.

## Fitur Utama
- **5 Layout Formal**: Classic, Academic, Compact Tech, Hybrid (tanpa foto), dan ID Photo (dengan upload foto profil 3x4).
- **10 Preset Bidang Pekerjaan**: Pencarian bidang pekerjaan (Software/IT, Finance, Engineering, Healthcare, Academia, Product/Creative, Business/Ops, Legal, Education, Mahasiswa/Fresh Graduate) yang otomatis mengatur section khusus + opsi mockup contoh.
- **Toggle & Urutan Section Dinamis**: Aktifkan/nonaktifkan tiap section dan atur urutannya dengan drag-and-drop.
- **Custom Section & Grid 12-Kolom**: Mode Vertikal atau Horizontal (`12`, `6|6`, `8|4`, `4|4|4`, `3|3|3|3`), drag-and-drop blok, dan atribut custom.
- **Kanvas A4 & Letter + Deteksi Lintas Halaman**: Ukuran kanvas 1:1 sesuai A4 / US Letter lengkap dengan garis batas halaman otomatis.
- **Edit Canvas (Two-Way Sync)**: Toggle `Edit Canvas` untuk mengedit teks langsung di kanvas dokumen sambil otomatis sinkron dengan form kiri.
- **Panduan Interaktif (`?`)**: Tour animasi fitur untuk pengguna baru.
- **Ekspor**: PDF Searchable (`.pdf`), Word native (`.docx`), dan simpan/muat JSON.

## Cara Menjalankan (< 5 Klik, Offline)
1. Unduh & ekstrak repository ini (ZIP).
2. Klik dua kali `start.bat` (Windows) atau jalankan `./start.sh` (macOS/Linux). Paket Python otomatis dipasang pada pembukaan pertama.
3. Browser otomatis membuka `http://127.0.0.1:8788`.

> Halaman panduan publik tersedia di folder `docs/` (siap diaktifkan via GitHub Pages: **Settings -> Pages -> Branch `main` -> Folder `/docs`**).
