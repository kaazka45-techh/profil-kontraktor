# Kokoh Nusantara — Company Profile Kontraktor

Situs company profile statis untuk **PT Karya Kokoh Nusantara**, perusahaan kontraktor konstruksi dan renovasi fiktif asal Bandung. Seluruh konten, proyek, klien, dan kontak di situs ini adalah contoh — **situs contoh, perusahaan fiktif**.

- **Repo:** <https://github.com/kaazka45-techh/profil-kontraktor>
- **Live:** <https://kaazka45-techh.github.io/profil-kontraktor/>
## Halaman

| Halaman | File | Ringkasan |
| --- | --- | --- |
| Beranda | `index.html` | Hero, layanan, keunggulan, proses kerja, portofolio, testimoni, dan CTA 
| Tentang | `tentang.html` | Profil perusahaan, nilai, perjalanan, tim, dan sertifikasi 
| Layanan | `layanan.html` | Enam layanan dengan detail lingkup pekerjaan dan alur konsultasi 
| Blog | `blog.html` | Daftar artikel dari `data/blog.json` dengan pencarian dan filter kategori 
| Detail artikel | `artikel.html?slug=...` | Isi artikel, metadata dinamis, artikel terkait
| Kontak | `kontak.html` | Alamat dan kontak fiktif
| Panel Admin | `admin.html` | CMS statis untuk CRUD artikel (mode demo lokal / GitHub Contents API) 
| 404 | `404.html` | Halaman galat untuk path yang tidak ditemukan di GitHub Pages 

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
