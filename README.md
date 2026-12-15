# Kokoh Nusantara — Company Profile Kontraktor

Situs company profile statis untuk **PT Karya Kokoh Nusantara**, perusahaan kontraktor konstruksi dan renovasi fiktif asal Bandung. Seluruh konten, proyek, klien, dan kontak di situs ini adalah contoh — **situs contoh, perusahaan fiktif**.

- **Repo:** <https://github.com/kaazka45-techh/profil-kontraktor>
- **Live:** <https://kaazka45-techh.github.io/profil-kontraktor/>
- **Teknologi:** HTML5, CSS3, dan JavaScript vanilla tanpa build tool atau dependensi server, sehingga bisa langsung dihosting di GitHub Pages.

## Halaman

| Halaman | File | Ringkasan |
| --- | --- | --- |
| Beranda | `index.html` | Hero, layanan, keunggulan, proses kerja, portofolio, testimoni, dan CTA |
| Tentang | `tentang.html` | Profil perusahaan, nilai, perjalanan, tim, dan sertifikasi |
| Layanan | `layanan.html` | Enam layanan dengan detail lingkup pekerjaan dan alur konsultasi |
| Blog | `blog.html` | Daftar artikel dari `data/blog.json` dengan pencarian dan filter kategori |
| Detail artikel | `artikel.html?slug=...` | Isi artikel, metadata dinamis, artikel terkait, dan JSON-LD BlogPosting |
| Kontak | `kontak.html` | Alamat dan kontak fiktif, Google Maps embed tanpa API key, serta form demo |
| Panel Admin | `admin.html` | CMS statis untuk CRUD artikel (mode demo lokal / GitHub Contents API) |
| 404 | `404.html` | Halaman galat untuk path yang tidak ditemukan di GitHub Pages |

Semua halaman publik memakai path relatif (`assets/...`, `data/blog.json`) agar tetap berjalan pada subpath GitHub Pages `/profil-kontraktor/`. `404.html` memakai path absolut `/profil-kontraktor/...` karena dapat disajikan dari path bersarang.

## Struktur Folder

```text
profil-kontraktor/
├── index.html
├── tentang.html
├── layanan.html
├── blog.html
├── artikel.html
├── kontak.html
├── admin.html
├── 404.html
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── css/style.css
│   ├── img/ (ilustrasi SVG, logo, favicon, logo-mark.png, og-cover.png)
│   └── js/
│       ├── main.js        # menu mobile, tahun footer, validasi form kontak
│       ├── blog-store.js  # loader data, localStorage demo, utilitas format
│       ├── blog.js        # render daftar blog, pencarian, filter kategori
│       ├── artikel.js     # render detail artikel, meta SEO, JSON-LD, artikel terkait
│       └── admin.js       # CMS: mode demo lokal dan GitHub Contents API
└── data/
    └── blog.json          # sumber data artikel (array objek artikel)
```

## Menjalankan Secara Lokal

Karena halaman mengambil `data/blog.json` lewat `fetch`, buka lewat server HTTP lokal, bukan `file://`.

```bash
# Dari folder repo
python3 -m http.server 8080
```

Lalu buka <http://localhost:8080/>. Untuk meniru subpath GitHub Pages:

```bash
mkdir -p /tmp/kkn-www
ln -s "$(pwd)" /tmp/kkn-www/profil-kontraktor
python3 -m http.server 8080 --directory /tmp/kkn-www
```

Buka <http://localhost:8080/profil-kontraktor/>.

## Skema Data Artikel (`data/blog.json`)

`data/blog.json` berisi array artikel dengan struktur:

```json
{
  "slug": "cara-menyusun-anggaran-proyek-konstruksi",
  "title": "Judul artikel",
  "category": "Perencanaan",
  "author": "Rina Kartikasari",
  "date": "2026-12-08",
  "readingTime": 7,
  "cover": "assets/img/blog-anggaran.svg",
  "excerpt": "Ringkasan artikel untuk kartu blog dan meta description.",
  "content": [
    "Paragraf pertama.",
    "## Subjudul",
    "Paragraf berikutnya."
  ],
  "featured": true
}
```

- `content` berupa array blok; blok yang diawali `## ` dirender sebagai subjudul, lainnya sebagai paragraf.
- `slug` dipakai pada URL `artikel.html?slug=...` dan dibuat otomatis dari judul saat menambah artikel di admin.
- `cover` harus diawali `assets/`, `/`, `https://`, atau `http://`.

## CMS Statis (`admin.html`)

Buka **Panel Admin** di <https://kaazka45-techh.github.io/profil-kontraktor/admin.html> atau tautan "Panel Admin" di footer. Panel berjalan sepenuhnya di sisi browser dan punya dua mode.

### 1. Mode Demo Lokal

Aktif otomatis saat `admin.html` dibuka dan tidak memerlukan token.

- Artikel diambil dari `data/blog.json`, lalu perubahan disimpan di `localStorage` browser dengan kunci `kkn_blog_demo_v1`.
- Perubahan hanya terlihat di browser yang sama (halaman Blog dan Artikel membaca data demo yang sama) dan **tidak** mengubah repo GitHub.
- Tombol **Reset Data Demo** menghapus data `localStorage` dan memuat ulang data asli dari `data/blog.json`.
- Cocok untuk mencoba tambah, edit, hapus, dan melihat hasil render tanpa menyentuh repo.

### 2. Mode GitHub (commit langsung ke repo)

Menulis perubahan ke `data/blog.json` melalui GitHub Contents API menggunakan Personal Access Token (PAT) yang diisi sendiri oleh pengguna di browser.

1. Buat **fine-grained personal access token** di GitHub: *Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token*.
2. Batasi **Repository access** hanya ke repo `kaazka45-techh/profil-kontraktor`.
3. Beri izin **Repository permissions → Contents: Read and write** (Metadata: Read-only otomatis). Izin lain tidak diperlukan.
4. Di `admin.html`, isi Owner (`kaazka45-techh`), Nama repo (`profil-kontraktor`), Branch (`main`), Path file JSON (`data/blog.json`), lalu tempel token dan klik **Hubungkan ke GitHub**.
5. Setelah status berubah menjadi **Terhubung ke GitHub**, tambah/edit/hapus artikel lalu klik **Simpan Artikel**. Panel akan membaca `data/blog.json` beserta `sha`-nya, lalu mengirim commit ke branch yang dipilih.
6. GitHub Pages biasanya memperbarui situs dalam 1–2 menit setelah commit.

Catatan keamanan dan operasional:

- **Tidak ada token yang di-hardcode** di repo maupun halaman. Token hanya ada di input dan memori tab (`state.token`), tidak ditulis ke `localStorage`, `sessionStorage`, cookie, atau kode.
- Token dihapus dari memori saat klik **Putuskan Koneksi** atau saat halaman ditutup (`pagehide`). Klik **Gunakan Mode Demo Lokal** juga mengosongkan kolom token.
- Jika token bocor, segera revoke di GitHub dan buat token baru.
- Jika muncul pesan konflik SHA (409), artinya `data/blog.json` berubah di GitHub; muat ulang koneksi lalu ulangi perubahan.
- Pesan galat umum: 401 (token tidak valid), 403 (izin Contents belum Read and write), 404 (repo/branch/path tidak ditemukan).

### Fitur Editor

- Tambah artikel baru, edit artikel yang ada, dan hapus artikel (dengan konfirmasi).
- Validasi kolom wajib: judul, kategori, tanggal, ringkasan, isi, dan format gambar sampul.
- Slug otomatis dari judul dan tidak boleh duplikat dengan artikel lain.
- Penanda artikel unggulan; artikel unggulan tampil menonjol di halaman Blog.
- Pada mode GitHub, setiap aksi simpan/hapus membuat satu commit dengan pesan `CMS: ...`.

## SEO dan Aksesibilitas

- Setiap halaman publik memiliki `title`, `meta description`, `link rel="canonical"`, Open Graph, Twitter Card, dan JSON-LD yang sesuai:
  - Beranda: `GeneralContractor` + `WebSite`.
  - Tentang: `AboutPage` + `GeneralContractor`.
  - Layanan: `CollectionPage` + `OfferCatalog`/`Service` + `GeneralContractor`.
  - Blog: `Blog` + `BlogPosting` + `BreadcrumbList` + `GeneralContractor`.
  - Kontak: `ContactPage` + `GeneralContractor`.
  - Artikel: `BlogPosting` yang diperbarui secara dinamis oleh `artikel.js`.
  - Panel admin: `WebPage`.
- Heading semantik (`h1` tunggal per halaman), `alt` pada gambar, `aria-label`, skip link, navigasi breadcrumb, dan atribut form yang aksesibel.
- `robots.txt` mengizinkan seluruh situs kecuali `admin.html`; `admin.html` juga memakai `meta robots noindex, nofollow`.
- `sitemap.xml` memuat URL penuh dengan base `https://kaazka45-techh.github.io/profil-kontraktor/`.
- `og-cover.png` (1200×630) dan `logo-mark.png` (512×512) tersedia untuk pratinjau sosial dan structured data.

## Google Maps dan Form Kontak

- Peta di `kontak.html` memakai embed `https://www.google.com/maps?q=...&output=embed` tanpa API key, dengan alamat fiktif `Jl. Jenderal Sudirman No. 123, Bandung, Jawa Barat 40114`.
- Form kontak bersifat **demo**: validasi dijalankan di browser (`assets/js/main.js`) dan menampilkan pesan sukses palsu; tidak ada data yang dikirim ke server atau layanan pihak ketiga.

## Deploy ke GitHub Pages

1. Repo publik `kaazka45-techh/profil-kontraktor`, branch `main`.
2. Buka **Settings → Pages**.
3. Source: **Deploy from a branch**, Branch: `main`, Folder: `/ (root)`, lalu Save.
4. Aktifkan **Enforce HTTPS** setelah sertifikat tersedia.
5. Tunggu workflow Pages selesai, lalu verifikasi URL live di tabel atas.

## Catatan

- Situs ini dibuat sebagai contoh portofolio; perusahaan, proyek, testimoni, alamat, nomor telepon, dan email bersifat fiktif.
- Jangan menggunakan token GitHub dengan izin berlebih. Untuk kontribusi publik, gunakan mode demo lokal atau fork repo.
