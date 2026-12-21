# LapakCerita Creator Hub

Website creator hub responsif dengan identitas warna lime green dari logo LapakCerita.

## Fitur
- Halaman utama bisa dibuka tanpa login.
- Halaman login terpisah (`login.html`) dengan Masuk dan Buat Akun.
- Pengunjung tetap bisa melihat sosial media dan donasi.
- Area download meminta login terlebih dahulu.
- File download menggunakan Supabase Storage private bucket dan signed URL.
- Search, filter kategori, ikon sosial media, dan layout responsif.

## File project
- `index.html` — halaman utama.
- `login.html` — halaman login opsional.
- `style.css` — styling website dan login.
- `script.js` — search, filter, status login, dan alur download.
- `auth-config.js` — konfigurasi Supabase.
- `auth.js` — autentikasi dan signed download.
- `login.js` — interaksi form login/daftar.
- `supabase-storage-policy.sql` — aturan akses file privat.
- `assets/` — logo LapakCerita, YouTube, TikTok, dan Saweria.

## Mengaktifkan login sungguhan

GitHub Pages bersifat statis, jadi autentikasi memakai Supabase.

1. Buat project di Supabase.
2. Buka **Project Settings → API**.
3. Salin **Project URL** dan **anon / publishable key**.
4. Buka `auth-config.js`, lalu isi `supabaseUrl` dan `supabaseAnonKey`.
5. Jangan pernah memasukkan `service_role` key ke website.
6. Di Supabase buka **Authentication → Providers**, aktifkan Email.
7. Buka **Authentication → URL Configuration**:
   - Site URL: alamat GitHub Pages website kamu.
   - Tambahkan alamat GitHub Pages dan halaman `login.html` ke Redirect URLs.
8. Buka **Storage**, buat bucket bernama `lapak-downloads` dan pastikan bucket **Private**.
9. Buka **SQL Editor**, jalankan isi file `supabase-storage-policy.sql`.
10. Upload file unduhan ke bucket `lapak-downloads` dengan nama/path berikut:
    - `ui-lyric-video-template.zip`
    - `visual-shader-pack.zip`
    - `color-grading-presets.zip`
11. Upload seluruh isi project dan folder `assets` ke repository GitHub, lalu tunggu GitHub Pages selesai deploy.

Setelah konfigurasi selesai, pengunjung bisa membuka homepage sebagai guest. Saat menekan Download, mereka diarahkan ke login. Setelah login, mereka kembali ke kartu file yang dipilih dan bisa menekan Download.

## Penting
- Sebelum URL dan key Supabase diisi, halaman login hanya menampilkan UI dan belum dapat memproses akun.
- File unduhan harus disimpan di bucket **Private** bernama `lapak-downloads` agar link file tidak terbuka untuk pengunjung umum.
- Jangan gunakan URL publik untuk file yang ingin dibatasi aksesnya.
- Jangan membagikan `service_role` key. Hanya gunakan anon/publishable key di `auth-config.js`.
- Link YouTube, TikTok, dan Saweria sudah terpasang. Ganti placeholder Instagram/Discord jika ingin menggunakannya.

## GitHub Pages
Pastikan `index.html`, `login.html`, CSS, JS, file konfigurasi, SQL, dan folder `assets` berada di root repository dengan struktur yang sama seperti di ZIP ini. Aktifkan Pages dari **Settings → Pages → Deploy from a branch → main → /(root)**.
