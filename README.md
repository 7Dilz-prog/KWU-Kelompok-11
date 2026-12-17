# SetorPoin — Ekosistem Setor Sampah Kering Kampus

Aplikasi web full-stack untuk ekosistem setor sampah kering kampus (kardus, botol plastik PET, kertas HVS bekas) berbasis poin instan (`1 Poin = Rp1`) dengan backend **Node.js** dan database **SQLite**.

## Fitur Utama
- **Role Mahasiswa (`student`):** Daftar akun mandiri (Email Kampus / WhatsApp), Beranda (saldo poin, QR Code SVG pribadi, tarif harian, riwayat), Setor Sampah terjadwal/simulasi, Tukar Poin ke voucher digital (Kantin, Fotokopi, E-Wallet), Panduan Pilah, serta Misi Mingguan & Klasemen Antar Fakultas.
- **Role Admin / Pos Timbang (`admin`):** Input timbangan aktual seluruh mahasiswa terdaftar, simulasi Timbangan Pintar, ringkasan keuangan untung-rugi (*gross margin* real-time), log transaksi pos, serta *Mode Switcher* untuk pratinjau tampilan Mahasiswa.
- **Keamanan Server (RBAC):** Password ter-hash (`crypto.scrypt`), sesi cookie `HttpOnly`, dan proteksi endpoint `/api/admin/*` (`403 Forbidden` untuk non-admin).

## Cara Menjalankan
1. Pastikan **Node.js v22.5+** sudah terpasang (direkomendasikan Node.js v24+).
2. Clone / pull branch `Delsyad`:
   ```bash
   git clone -b Delsyad https://github.com/7Dilz-prog/KWU-Kelompok-11.git
   cd KWU-Kelompok-11
   ```
3. Jalankan server:
   ```bash
   npm start
   ```
4. Buka di browser: `http://localhost:3000`

## Akun Demo Bawaan
- **Admin Pos:** `admin@setorpoin.ac.id` / `admin123`
- **Mahasiswa:** `nadia.putri@mahasiswa.ac.id` / `mahasiswa123` (atau daftar akun baru lewat tab **Daftar Mahasiswa**)
