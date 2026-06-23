# Rekam Medis Anak

Aplikasi rekam medis online untuk pasien anak. Dibangun dengan **Next.js 16**
(App Router) dan **Supabase** (Postgres + Auth + Storage), dengan dashboard
modern: sidebar navigasi, alur input rekam medis bertahap, tabel data dengan
pencarian & filter, grafik pertumbuhan, dan analisa BB/TB sederhana.

## Fitur

- **Dashboard** — ringkasan jumlah pasien, kunjungan bulan ini/hari ini,
  kunjungan yang sedang berjalan, dan daftar kunjungan terbaru.
- **Data Anak** — tabel seluruh pasien dengan pencarian nama, filter jenis
  kelamin, dan urutan; tambah/edit data pasien.
- **Input Rekam Medis** — alur kunjungan bertahap (wizard):
  1. Anamnesis
  2. Pemeriksaan Fisik (antropometri + tanda vital)
  3. Pemeriksaan Penunjang (unggah gambar/PDF ke Supabase Storage)
  4. Penatalaksanaan (diagnosis & terapi)
  5. CPPT SOAP (catatan perkembangan harian, bisa lebih dari satu per kunjungan)
- **Riwayat Kunjungan** — tabel seluruh kunjungan dengan pencarian nama
  pasien, filter status, dan rentang tanggal.
- **Analisa** — distribusi jenis kelamin, tren kunjungan 6 bulan terakhir,
  dan analisa status gizi (BB/U) & tinggi (TB/U) sederhana di seluruh pasien.
- **Grafik pertumbuhan** per pasien (berat & tinggi dari setiap kunjungan)
  menggunakan Recharts.

> **Catatan tentang Analisa BB/TB:** perhitungan status gizi/tinggi di
> aplikasi ini memakai acuan median yang **disederhanakan** (titik referensi
> per beberapa bulan + estimasi SD), **bukan** tabel LMS WHO Child Growth
> Standards resmi. Tujuannya hanya sebagai indikasi awal di dalam dashboard.
> Selalu verifikasi dengan kurva pertumbuhan WHO/KMS resmi dan penilaian
> klinis dokter sebelum dipakai untuk keputusan diagnosis atau tatalaksana.
> Detail & disclaimer lengkap ada di komentar `lib/utils/growth.ts`.

## Tech stack

| Layer        | Pilihan                                              |
|--------------|-------------------------------------------------------|
| Framework    | Next.js 16 (App Router, Server Actions, Server Components) |
| Database     | Supabase Postgres + Row Level Security                |
| Auth         | Supabase Auth (email/password)                        |
| File storage | Supabase Storage (bucket privat `supporting-exam-files`) |
| Styling      | Tailwind CSS v4 (token warna & font custom)            |
| Grafik       | Recharts                                               |
| Ikon         | lucide-react                                           |

## Cara Install

### 1. Clone & install dependency

```bash
npm install
```

### 2. Buat project Supabase

1. Buka [supabase.com](https://supabase.com), buat project baru.
2. Buka **SQL Editor**, jalankan seluruh isi file `supabase/schema.sql`.
   File ini membuat semua tabel, index, Row Level Security, trigger
   `updated_at`, dan storage bucket privat untuk file pemeriksaan penunjang.
3. Buka **Project Settings > API**, salin `Project URL` dan `anon public` key.

### 3. Buat akun dokter pertama

Aplikasi ini sengaja tidak punya halaman daftar (hanya dokter pemilik data
yang login). Buat akun dari **Authentication > Users > Add user** di
dashboard Supabase, lalu pakai email & password itu untuk login.

### 4. Environment Variables

```bash
cp .env.local.example .env.local
```

Isi nilai berikut di `.env.local` dengan nilai dari langkah 2:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 5. Database

Skema lengkap ada di `supabase/schema.sql` dan terdiri dari 7 tabel:

| Tabel              | Isi                                                   |
|---------------------|--------------------------------------------------------|
| `patients`          | data master pasien anak                                |
| `visits`            | satu baris per kedatangan pasien                        |
| `anamnesis`         | satu baris per kunjungan                                |
| `physical_exam`     | satu baris per kunjungan (antropometri + tanda vital jsonb) |
| `supporting_exam`   | banyak baris per kunjungan (metadata file di Storage)   |
| `management_plan`   | satu baris per kunjungan (diagnosis & terapi)           |
| `cppt_notes`        | banyak baris per kunjungan (catatan SOAP harian)        |

Row Level Security aktif di semua tabel: setiap baris terikat ke
`created_by` (id dokter yang login), jadi kalau nanti ada dokter lain,
data otomatis terisolasi tanpa mengubah kode aplikasi.

### 6. Jalankan Project

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) — akan diarahkan ke
`/login`, lalu ke `/dashboard` setelah berhasil masuk.

Build production:

```bash
npm run build
npm run start
```

### 7. Deploy ke Vercel

1. Push repo ini ke GitHub.
2. Buka [vercel.com](https://vercel.com), import repo.
3. Isi environment variables `NEXT_PUBLIC_SUPABASE_URL` dan
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` yang sama seperti di `.env.local`.
4. Deploy.

## Struktur Folder

```
app/
  login/                          halaman & server action login/logout
  dashboard/
    layout.tsx                    shell: sidebar + topbar + nav mobile
    page.tsx                      Dashboard (ringkasan & statistik)
    patients/
      page.tsx                    Data Anak (tabel + cari + filter)
      new/page.tsx                form tambah pasien
      [id]/page.tsx                profil pasien + grafik pertumbuhan + analisa
      [id]/edit/page.tsx           form edit pasien
    input/
      page.tsx                    pilih pasien / lanjutkan kunjungan berjalan
      [visitId]/page.tsx           wizard 5 tahap rekam medis
    visits/
      page.tsx                    Riwayat Kunjungan (tabel + cari + filter)
      [id]/page.tsx                ringkasan lengkap satu kunjungan
    analytics/
      page.tsx                    Analisa (grafik & status gizi)

components/
  sidebar.tsx, mobile-nav.tsx, topbar.tsx   navigasi
  ui/                              primitif UI (Card, Badge, Field, dll)
  patients/                        tabel & form pasien
  visits/                          tabel kunjungan
  forms/                           form tiap tahap wizard + stepper
  charts/                          grafik pertumbuhan & analisa (Recharts)

lib/
  supabase/                        client Supabase (browser, server, proxy)
  types/database.ts                tipe TypeScript yang merefleksikan skema
  utils/
    age.ts                         hitung umur dari tanggal lahir
    growth.ts                      analisa BB/U & TB/U sederhana (lihat disclaimer)
    format.ts                      format tanggal & label Indonesia
  actions/                         semua Server Action (CRUD per tabel + wizard)

supabase/
  schema.sql                       skema lengkap: tabel, index, RLS, storage bucket

proxy.ts                           proxy.ts (pengganti middleware.ts di Next.js 16),
                                    menjaga session login tetap aktif di setiap request
```

## Catatan Arsitektur

- **Row Level Security aktif sejak awal**, meski saat ini hanya satu dokter
  yang memakai. Setiap baris data terikat ke `created_by` (id dokter).
- **Setiap modul rekam medis adalah tabel terpisah** yang terhubung ke
  `visits`, bukan satu tabel besar — supaya tiap modul mudah diubah
  sendiri-sendiri tanpa memengaruhi modul lain.
- **File pemeriksaan penunjang disimpan di Supabase Storage**, bukan di
  database. Tabel `supporting_exam` hanya menyimpan path filenya, diakses
  lewat signed URL (bucket privat, berlaku 10 menit per akses).
- **Wizard input rekam medis** memakai Server Actions yang langsung
  redirect ke tahap berikutnya setelah berhasil disimpan (`?step=1..5`),
  jadi setiap tahap bisa dibuka ulang/diedit kapan saja lewat stepper di
  bagian atas halaman, dan kunjungan yang belum selesai bisa dilanjutkan
  dari menu **Input Rekam Medis**.
