# Bukti Dukung Akreditasi SMP 2026

Aplikasi web database bukti dukung akreditasi untuk Pengawas Sekolah dan Kepala Sekolah —
mengelola skor mandiri, bukti tersedia/perlu dilengkapi, dan catatan untuk **59 indikator**
(19 Guru + 21 Kepala Sekolah + 19 Iklim Lingkungan Belajar) di **10 sekolah binaan**.

Versi ini di-deploy sebagai situs sungguhan di Netlify — datanya tersimpan permanen di
**Netlify Blobs** (database bawaan Netlify, tanpa perlu daftar layanan database terpisah
seperti Supabase/Firebase). Ini adalah versi "beneran" dari aplikasi yang sebelumnya berjalan
sebagai artifact Claude (yang datanya hanya tersimpan selama sesi artifact).

## Isi Proyek

```
├── netlify.toml              # Konfigurasi build & routing Netlify
├── package.json
├── index.html
├── src/
│   ├── App.jsx                # Aplikasi React utama
│   ├── main.jsx
│   ├── index.css
│   └── data/indicators.json   # Data 59 indikator (boleh disunting bila rubrik berubah)
├── netlify/functions/
│   ├── schools.cjs            # API data 10 sekolah (GET/PUT, PUT wajib kode admin)
│   └── evidence.cjs           # API bukti dukung per sekolah (GET/PUT/DELETE)
└── .env.example                # Contoh variabel ADMIN_CODE
```

## Cara Deploy ke Netlify (lewat GitHub — untuk pengguna non-teknis)

### 1. Unggah proyek ini ke GitHub

1. Buka [github.com/new](https://github.com/new), buat repository baru (mis. `bukti-dukung-akreditasi`), boleh **Private**.
2. Ekstrak file zip proyek ini di komputer Anda.
3. Di halaman repository GitHub yang baru dibuat, klik **"uploading an existing file"**, lalu seret (drag & drop) **seluruh isi folder** hasil ekstrak ke halaman tersebut, lalu klik **Commit changes**.
   - Alternatif bagi yang terbiasa terminal: `git init && git add . && git commit -m "init" && git remote add origin <url-repo-anda> && git push -u origin main`

### 2. Hubungkan repository ke Netlify

1. Buka [app.netlify.com](https://app.netlify.com) → login/daftar (bisa pakai akun GitHub langsung).
2. Klik **Add new site → Import an existing project**.
3. Pilih **GitHub**, izinkan akses, lalu pilih repository yang baru Anda buat.
4. Netlify akan otomatis mendeteksi pengaturan build dari file `netlify.toml` (build command `npm run build`, folder publish `dist`, folder functions `netlify/functions`) — **biarkan apa adanya**, tidak perlu diubah.
5. Klik **Deploy site**. Tunggu 1–3 menit sampai status berubah menjadi **Published**.

### 3. Atur Kode Akses Pengawas (WAJIB dilakukan)

Secara default, kode akses "Mode Pengawas" adalah `akreditasi2026` — ini **harus diganti** agar aman:

1. Di dashboard situs Netlify Anda: **Site configuration → Environment variables → Add a variable**.
2. Isi:
   - Key: `ADMIN_CODE`
   - Value: (buat kode rahasia sendiri, mis. `TanahLaut2026Aman!`)
   - **Scopes**: pastikan centang **"Functions"** (dan boleh sekalian centang semua scope
     lainnya). Ini langkah yang paling sering terlewat — bila hanya scope "Builds" yang
     tercentang, kode baru tidak akan pernah terbaca oleh aplikasi meskipun sudah disimpan.
   - **Contexts**: pilih **"Same value for all deploy contexts"** (atau minimal centang
     "Production") supaya berlaku di situs yang sedang Anda pakai.
3. Klik **Create variable**.
4. Buka tab **Deploys** → klik **Trigger deploy → Deploy site**. Ini **wajib** — environment
   variable yang baru ditambah/diubah tidak otomatis berlaku untuk fungsi yang sudah berjalan;
   harus ada deploy baru agar diterapkan.
5. Setelah deploy selesai (status "Published"), coba masuk sebagai Pengawas dengan kode
   barunya. Jika muncul pesan bahwa server "masih memakai kode bawaan", berarti langkah 2
   (scope) atau langkah 4 (deploy ulang) belum benar-benar dilakukan — ulangi keduanya.

### 4. Selesai — bagikan tautannya

Tautan situs Anda muncul di bagian atas dashboard Netlify (format `https://nama-acak.netlify.app`,
bisa diganti ke nama yang lebih mudah diingat lewat **Site configuration → Change site name**,
atau dihubungkan ke domain sendiri lewat **Domain management**).

Bagikan tautan ini ke 10 sekolah binaan, beserta **kode akses sekolah masing-masing** (lihat
tabel kode default di bagian "Cara Pakai Aplikasi" di bawah, atau kode baru bila sudah Anda
ganti) — guru/kepala sekolah tinggal pilih perannya, pilih sekolahnya, dan masukkan kodenya.
Kode akses Pengawas (`ADMIN_CODE`) cukup Anda dan pihak yang Anda percaya yang tahu.

## Cara Pakai Aplikasi

- **Guru / Kepala Sekolah**: buka tautan → layar awal akan menanyakan **"Masuk sebagai"** →
  pilih **Guru Mata Pelajaran** atau **Kepala Sekolah** → pilih nama sekolah dari daftar →
  masukkan **Kode Akses Sekolah** (lihat tabel kode default di bawah, atau minta ke Pengawas
  bila sudah diganti). Setelah masuk, mereka **hanya bisa membuka sekolahnya sendiri** — tidak
  ada menu untuk pindah ke sekolah lain. Guru otomatis hanya melihat **Bagian I**; Kepala Sekolah
  otomatis hanya melihat **Bagian II & III**. Data tersimpan otomatis (indikator
  "Menyimpan.../Tersimpan" di pojok kanan atas). Tombol **Keluar** di header untuk berganti
  pengguna pada perangkat yang dipakai bersama.
- **Pengawas**: pada layar "Masuk sebagai", pilih **Pengawas**, lalu masukkan `ADMIN_CODE`
  (kode akses Pengawas, bukan kode akses sekolah). Setelah masuk, langsung tersedia: menu
  **Beranda** untuk ringkasan sekolah, menu **Rekap Antarsekolah** untuk perbandingan skor
  dan grafik, serta akses penuh untuk menyunting NPSN/nama Kepala Sekolah/**Kode Akses
  Sekolah**, mereset data sebuah sekolah, dan menambah sekolah binaan baru lewat tombol
  **"+ Tambah Sekolah"** di halaman Beranda (kode akses terisi acak otomatis, boleh diganti
  sebelum disimpan). Tombol **Mode Pengawas** di kanan atas header bisa dipakai untuk
  mengunci sementara akses ubah/reset (mis. saat layar ditunjukkan ke orang lain) tanpa
  perlu keluar dari peran Pengawas — klik lagi dan masukkan `ADMIN_CODE` untuk membukanya
  kembali.

### Kode Akses Sekolah (default)

Setiap sekolah punya kode akses sendiri agar guru/kepala sekolahnya hanya bisa membuka
sekolahnya sendiri. Kode di bawah ini adalah **nilai bawaan** — sangat disarankan untuk
segera menggantinya (lewat Mode Pengawas → buka sekolah tsb. → field "Kode Akses Sekolah")
sebelum dibagikan secara luas, terutama karena kode dan datanya tersimpan di database yang
sama (lihat catatan Keamanan di bawah).

| Sekolah | Kode Default |
|---|---|
| SMPN 1 Jorong | 1001 |
| SMPN 1 Kintap | 1002 |
| SMPN 3 Panyipatan | 1003 |
| SMPN 1 Tambang Ulang | 1004 |
| SMPN 4 Bajuin | 1005 |
| SMPN 4 Pelaihari | 1006 |
| SMPN 5 Pelaihari | 1007 |
| SMPS IT Sirajul Huda | 1008 |
| SMPS Muhammadiyah | 1009 |
| SMP Tahfizh Bilingual Daarul Qur'an Istiqomah | 1010 |

## Menjalankan di Komputer Sendiri (opsional, untuk pengembangan)

Perlu [Node.js](https://nodejs.org) versi 18 ke atas dan [Netlify CLI](https://docs.netlify.com/cli/get-started/):

```bash
npm install
npm install -g netlify-cli
netlify dev
```

`netlify dev` menjalankan frontend + Netlify Functions sekaligus secara lokal (biasanya di
`http://localhost:8888`), termasuk emulasi Netlify Blobs untuk pengujian tanpa memengaruhi data
yang sudah live di situs Anda.

## Mengubah Data Indikator

Bila rubrik akreditasi diperbarui, sunting `src/data/indicators.json` (struktur: `kp` = Guru,
`kk` = Kepala Sekolah, `il` = Iklim Lingkungan; masing-masing berisi daftar `butir`, dan tiap
butir berisi daftar `items` dengan `code`, `name`, `penjelasan`, `tindakan`, `telaah`,
`wawancara`, `observasi`). Setelah disunting, commit & push ke GitHub — Netlify otomatis
mem-build ulang dan men-deploy versi terbaru.

## Troubleshooting

| Gejala | Kemungkinan Penyebab & Solusi |
|---|---|
| Halaman blank/putih setelah deploy | Buka tab **Deploys** di Netlify, klik deploy terakhir, lihat **Deploy log** untuk pesan error build. |
| "Gagal memuat data dari server" saat buka aplikasi | Cek tab **Functions** di dashboard Netlify — pastikan `schools` dan `evidence` terdaftar dan tidak error. Coba buka langsung `https://situs-anda.netlify.app/api/schools` di browser; harus muncul teks JSON berisi 10 sekolah. |
| Kode Pengawas tidak diterima padahal sudah benar | Lihat pesan error di layar login Pengawas: bila muncul kata "kode bawaan", server belum membaca `ADMIN_CODE` kustom Anda. Perbaiki dua hal ini lalu **Trigger deploy** ulang: (1) Environment variable `ADMIN_CODE` — pastikan scope-nya mencakup **Functions**; (2) sudah tersimpan untuk context **Production**. Environment variable baru TIDAK pernah berlaku tanpa deploy ulang, meskipun sudah disimpan di dashboard. |
| Data hilang/reset tanpa sengaja | Fitur reset hanya bisa diakses lewat Mode Pengawas + konfirmasi modal; pastikan kode akses hanya dipegang orang yang berwenang. |

## Keamanan & Batasan yang Perlu Diketahui

- **Kode Akses Sekolah bukan login sungguhan** — ini gerbang ringan (mirip PIN), bukan
  autentikasi terenkripsi. Kode disimpan apa adanya di database yang sama dengan data sekolah,
  dan pemeriksaannya terjadi di sisi aplikasi (browser), sehingga secara teknis dapat dilewati
  oleh pengguna yang cukup paham cara kerja developer tools browser. Untuk pemakaian normal
  (guru/kepsek yang hanya diberi tahu kode sekolahnya sendiri lewat Pengawas), ini sudah cukup
  mencegah orang salah membuka/mengubah data sekolah lain secara tidak sengaja atau iseng.
- Kode `ADMIN_CODE` (env var, bukan kode sekolah) hanya melindungi tindakan sensitif tingkat
  Pengawas (ubah data induk sekolah termasuk Kode Akses, reset seluruh data sekolah) — ini
  diverifikasi di server (Netlify Function), lebih kuat dibanding gerbang Kode Akses Sekolah.
- Pilihan peran (Guru/Kepala Sekolah/Pengawas) tidak tersimpan otomatis di perangkat — setiap
  kali membuka tautan di perangkat/browser baru, pengguna akan diminta memilih peran & memasukkan
  kode lagi.
- Data tersimpan permanen selama situs Netlify aktif. Untuk cadangan tambahan, Pengawas dapat
  sesekali menyalin isi Rekap Antarsekolah secara manual.
- Bila ke depan dibutuhkan login per sekolah yang sesungguhnya (setiap kepala sekolah punya
  akun & kata sandi terenkripsi, atau kode aksesnya tidak dapat dilihat lewat network tab),
  itu memerlukan penambahan sistem autentikasi sungguhan (mis. Netlify Identity, atau hashing
  kode di server) — beri tahu saya bila ingin dikembangkan ke arah itu.
