# 🎶 NadaKu – Aplikasi Belajar Gitar & Keyboard

Aplikasi Android untuk belajar gitar dan keyboard 1 jam sehari, dengan poin hadiah yang bisa ditukar ke orang tua (maksimal Rp100.000 per bulan).

## Isi aplikasi

| Tahap | Lama | Materi |
|---|---|---|
| Kunci mayor | Hari 1–3 | C, G, F · D, A, E · B, D7, G7 + rumus I–IV–V. Lagu: *Twinkle Twinkle*, *Happy Birthday*, *Amazing Grace* |
| Kunci minor | Hari 4–6 | Am, Em, Dm · Bm, F#m, Gm · Cm, Fm. Lagu: *Greensleeves*, *House of the Rising Sun*, *Scarborough Fair* |
| Program lagu | Hari 7–96 (±3 bulan) | 30 lagu populer (13 Indonesia, 17 luar negeri), 1 lagu = 3 hari: kenali chord → pola iringan → main penuh |

- **Setiap sesi 60 menit**, dibagi 6 langkah (pemanasan, teori, chord, perpindahan, lagu, ulasan + kuis). Timer hanya berjalan saat layar sesi terbuka, dengan cek kehadiran tiap 15 menit.
- **Tutorial praktik** di tiap langkah: diagram chord gitar, tuts keyboard, suara chord, metronom, pola genjrengan, iringan otomatis yang menyorot chord, tantangan pindah chord 1 menit, dan video YouTube.
- **Kamus chord**: 16 jenis × 12 nada = 192 chord, untuk gitar (beberapa posisi) dan keyboard, plus tabel chord per kunci.
- **Alat**: metronom, nada referensi stem gitar, keyboard virtual.
- **Poin**: sesi selesai 25 poin, kuis sempurna +5, 7 hari beruntun +25. 1.000 poin = Rp100.000, maksimal 1.000 poin per bulan.
- **Menu Orang Tua** (dilindungi PIN): menyetujui/menolak klaim poin, melihat progres, mengatur izin lebih dari 1 sesi per hari.

Lirik lagu berhak cipta tidak dimasukkan. Aplikasi menampilkan chord yang disederhanakan untuk belajar, plus tautan ke sumber chord/lirik dan pencarian tutorial YouTube. Lirik hanya ditampilkan untuk lagu domain publik.

---

## Cara membuat APK lewat GitHub (tanpa install apa pun di komputer)

### 1. Buat akun & repository
1. Daftar di **github.com** (gratis), lalu login.
2. Klik **+** di kanan atas → **New repository**.
3. Isi nama, misalnya `nadaku`. Pilih **Public** (gratis tanpa batas menit build) atau Private. **Jangan** centang "Add a README". Klik **Create repository**.

### 2. Upload file
1. Ekstrak file ZIP proyek ini di komputer.
2. Di halaman repository yang masih kosong, klik tautan **uploading an existing file**.
3. Buka folder hasil ekstrak, pilih **semua isinya** (folder `.github`, `android`, `assets`, `tests`, `www`, dan file-file lainnya), lalu seret ke halaman GitHub.
   - Di Windows, folder `.github` terlihat biasa. Di Mac, tekan `Cmd + Shift + .` di Finder untuk menampilkan folder yang namanya diawali titik.
4. Tunggu semua file selesai terunggah, lalu klik **Commit changes**.
5. Periksa: di halaman repository harus ada folder `.github`. Jika tidak ada, lihat bagian *Masalah umum* di bawah.

### 3. Tunggu build otomatis (±5–8 menit)
1. Klik tab **Actions**. Akan ada proses bernama **Build APK Android** yang sedang berjalan (ikon kuning).
2. Jika diminta, klik tombol hijau untuk mengizinkan workflow berjalan.
3. Setelah ikon berubah jadi centang hijau ✅, APK sudah jadi.

### 4. Unduh & pasang APK di HP
1. Di halaman utama repository, lihat bagian **Releases** di kanan → klik versi terbaru → unduh **NadaKu.apk**.
   (Alternatif: tab Actions → klik proses terakhir → bagian *Artifacts* → **NadaKu-apk**, berupa ZIP berisi APK.)
2. Kirim file APK ke HP Android (atau buka halaman Releases langsung dari browser HP).
3. Buka file APK di HP. Jika muncul peringatan, izinkan **Instal dari sumber tidak dikenal** untuk browser/file manager tersebut.
4. Buka aplikasi **NadaKu** 🎉

### 5. Memperbarui aplikasi
Setiap kali ada file yang diubah lalu di-commit ke GitHub, APK baru otomatis dibuat dan muncul di Releases. Pasang APK baru di atas yang lama: progres dan poin tetap tersimpan.

---

## Mengubah materi (untuk guru)

Semua materi ada di folder `www/js/data/` dan bisa diedit langsung di GitHub (buka file → ikon pensil ✏️ → **Commit changes**):

| File | Isi |
|---|---|
| `songs.js` | 30 lagu: judul, kunci, capo, tempo, progresi chord per bagian, tips, sumber |
| `curriculum.js` | 6 hari dasar (teks, langkah, kuis) dan template 3 hari per lagu |
| `videos.js` | Daftar video YouTube (ganti `id` dengan kode video lain) |
| `../store.js` | Aturan poin (`RULES`): poin per sesi, bonus, batas bulanan, nilai rupiah |

Format progresi chord: chord dipisah spasi, birama dipisah `|`. Contoh: `G Em | C D` = 2 birama, masing-masing berisi 2 chord.

Setiap build otomatis menjalankan tes yang memastikan semua chord di materi bisa ditampilkan dan bentuk jarinya benar. Jika tes gagal, tab Actions akan menunjukkan chord yang bermasalah.

## Masalah umum

- **Folder `.github` tidak ikut terunggah** → di repository klik **Add file → Create new file**, ketik nama `.github/workflows/build-apk.yml`, salin isi file tersebut dari ZIP, lalu **Commit changes**.
- **Build gagal (ikon merah)** → klik prosesnya untuk melihat langkah yang gagal. Pastikan semua folder (terutama `android` dan `www`) dan file `package.json` serta `package-lock.json` sudah terunggah.
- **Video tidak bisa diputar di dalam aplikasi** → beberapa pemilik video menonaktifkan pemutaran di aplikasi lain. Pakai tombol **Buka di YouTube**.
- **Data tersimpan di HP** → progres dan poin disimpan di HP masing-masing. Menghapus data aplikasi atau uninstall akan menghapus progres.

## Mencoba di komputer
Buka folder `www` dengan server lokal, misalnya `npx http-server www`, lalu buka alamatnya di Chrome.
