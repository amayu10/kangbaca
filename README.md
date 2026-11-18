# Kang Baca - Platform Web Baca Komik Modern

**Kang Baca** adalah platform web pembaca komik digital (Manga, Manhwa, Manhua) modern, cepat, dan ringan yang dibangun berdasarkan **Product Requirement Document (PRD) v2.0.0**.

Mengutamakan kenyamanan membaca maksimal melalui **Clean & Minimalist Dark UI** fungsional tanpa ornamen visual berlebihan (*no AI-slop visual bloat*).

---

## 🚀 Fitur Unggulan

### 1. Reader Engine (Core Module)
* **Webtoon Vertical Reader:** Mode gulir vertikal *seamless* tanpa sela antar halaman gambar dengan pembatasan lebar `max-w-3xl` di desktop untuk ergonomi visual mata.
* **Single & Double Page Reader:** Mode baca horizontal per halaman (kiri-ke-kanan atau kanan-ke-kiri untuk Manga) dengan navigasi panah keyboard (`ArrowLeft`, `ArrowRight`) serta tap layar.
* **Preloading & Lazy Loading:** Gambar berikutnya dimuat 3 halaman lebih awal di latar belakang (*background pre-fetching*).
* **Floating Control Bar Mengambang:** Auto-hide saat scroll ke bawah dan muncul saat scroll ke atas atau hover. Dilengkapi tombol Prev/Next Chapter, Quick Chapter Picker, Mode Switcher, Fit Image (Width/Height/Original), Bookmark, dan Layar Penuh (Fullscreen).
* **Auto-Resume & Position Tracking:** Menyimpan posisi `scrollY` dan chapter terakhir secara otomatis (throttled). Saat komik dibuka kembali, sistem otomatis melanjutkan ke posisi baca terakhir!

### 2. Discovery, Katalog & Multi-Filter Cerdas
* **Homepage Feed:** Hero Carousel unggulan, Rilis Update Terbaru, Komik Populer (Filter Hari Ini, Minggu Ini, Semua), dan Rekomendasi Pilihan Editor.
* **Advanced Multi-Filter & Instant Search:** Pencarian judul/penulis seketika dengan filter multi-genre (Action, Fantasy, Romance, dll), tipe (Manhwa/Manga/Manhua), status (Ongoing/Completed), dan sorting (Populer, Terbaru, Rating, Judul).
* **Halaman Detail Komik Lengkap:** Banner ambient blur, sinopsis, daftar chapter dengan tombol Sort Ascending/Descending (Ch 1 → 100 atau sebaliknya) serta pencarian nomor chapter.

### 3. Komunitas, Pustaka & Riwayat
* **Pustaka Pribadi / Bookmark:** Menyimpan komik favorit dengan indikator visual *badge* jika ada chapter baru.
* **Dashboard Riwayat Baca:** Menampilkan histori bacaan dengan persentase kemajuan dan tombol instan "Lanjutkan Membaca".
* **Nested Comments System (Spoiler-Safe):** Kolom komentar bertingkat (balasan) di akhir chapter dengan tombol pembantu tag `[spoiler]isi spoiler[/spoiler]` yang tersensor sampai diklik pengguna.
* **Rating Interaktif:** Pembaca dapat memberikan rating 1–5 bintang langsung pada detail komik.

### 4. Admin CMS & Content Operations
* **Comic Management (CRUD):** Tambah, ubah, dan hapus komik beserta metadata lengkap.
* **Bulk Zip Chapter Uploader (Auto-WebP Converter):** Unggah file `.zip` berisi puluhan gambar chapter. Sistem otomatis mengekstrak berkas menggunakan `jszip`, mengurutkan nama file secara alami (`01.png`, `02.png`, `10.png`), mengonversi ke format WebP (~80% kualitas), dan mempublikasikan chapter.
* **Chapter Manager & Re-order:** Kelola urutan halaman atau hapus halaman yang salah.
* **Moderasi Komentar:** Panel admin untuk menghapus komentar spam/kasar.

---

## 🛠️ Tech Stack

* **Framework:** Next.js (App Router, Turbopack, React 19, TypeScript)
* **Styling & Theme:** Tailwind CSS & Clean Dark CSS Theme (`#000000`, `#0e0e0e`, `#141414`, `#1f1f1f`, `#3B82F6`)
* **Icons:** `lucide-react`
* **Arsip & Konverter:** `jszip` + HTML5 Canvas WebP Compression
* **Database:** MySQL 8.x via `mysql2` (Laragon) + fallback otomatis LocalStorage (aplikasi tetap berfungsi penuh tanpa database)
* **Auth:** Password hashing `scrypt` + cookie sesi httpOnly bertanda tangan HMAC-SHA256
* **Upload:** Penyimpanan gambar chapter di `public/uploads/` melalui Route Handler multipart

---

## 📦 Struktur Direktori

```text
KangBaca/
├── src/
│   ├── app/
│   │   ├── admin/               # Panel Admin CMS & Bulk Zip Uploader
│   │   │   ├── page.tsx
│   │   │   └── upload-zip/page.tsx
│   │   ├── comics/              # Katalog & Filter Multi-Kategori
│   │   │   ├── page.tsx
│   │   │   └── [slug]/
│   │   │       ├── page.tsx     # Detail Komik
│   │   │       └── [chapterSlug]/page.tsx  # Reader Engine
│   │   ├── api/                 # Route Handlers (REST)
│   │   │   ├── auth/            # login, register, logout, session
│   │   │   ├── comics/          # CRUD komik
│   │   │   ├── chapters/        # CRUD chapter
│   │   │   ├── users/           # Manajemen pengguna (admin)
│   │   │   └── upload/          # Upload gambar chapter
│   │   ├── history/             # Dashboard Riwayat Baca & Progress
│   │   ├── library/             # Pustaka & Bookmark
│   │   ├── globals.css          # Tema Gelap & Variabel CSS
│   │   ├── layout.tsx
│   │   └── page.tsx             # Homepage Feed
│   ├── components/
│   │   ├── admin/
│   │   │   ├── BulkZipUploader.tsx
│   │   │   └── ComicChaptersManager.tsx
│   │   ├── comments/
│   │   │   └── CommentSection.tsx
│   │   ├── reader/
│   │   │   └── ReaderEngine.tsx
│   │   ├── ComicCard.tsx
│   │   ├── ComicDetailView.tsx
│   │   ├── FeaturedCarousel.tsx
│   │   ├── Footer.tsx
│   │   └── Navbar.tsx
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts        # Sync client (fire-and-forget)
│   │   │   └── upload.ts        # Helper upload gambar
│   │   ├── auth/
│   │   │   ├── password.ts      # Hash/verify scrypt
│   │   │   └── session.ts       # Cookie sesi & admin guard
│   │   ├── data/
│   │   │   ├── initialData.ts   # Data Seed Komik & Chapter
│   │   │   └── StoreContext.tsx # Global State & Persistent Storage
│   │   └── db/
│   │       ├── mysql.ts         # Connection pool
│   │       └── comics.ts        # Query komik & chapter
│   └── types/
│       └── comic.ts             # TypeScript Type Definitions
├── database/
│   ├── schema.sql               # Skema MySQL lengkap + seed admin
│   └── seed_manhwa.sql          # Data contoh manhwa
├── public/uploads/              # Gambar chapter hasil upload (gitignored)
├── comic_reader_platform_prd.md # Dokumen Spesifikasi Produk
├── .env.example
├── package.json
└── tsconfig.json
```

---

## ⚡ Menjalankan Proyek

### 1. Menjalankan Server Pengembangan

```bash
cp .env.example .env   # sesuaikan kredensial MySQL & AUTH_SECRET
npm run dev
```

Buka peramban di [http://localhost:3000](http://localhost:3000).

### 2. Membangun untuk Produksi

```bash
npm run build
npm start
```

### 3. Menghubungkan Basis Data MySQL / Laragon (Opsional)
Jika ingin menghubungkan dengan MySQL (misal via Laragon):
1. Buat database baru bernama `kang_baca` di phpMyAdmin / HeidiSQL / MySQL CLI.
2. Impor berkas skema yang tersedia:
   ```bash
   database/schema.sql
   ```
3. Akun administrator default yang siap digunakan:
   - **Username:** `admin`
   - **Password:** `admin123`

*Catatan:* Aplikasi tetap berfungsi 100% penuh secara offline/lokal tanpa MySQL aktif dengan penyimpanan terpadu di LocalStorage browser.
