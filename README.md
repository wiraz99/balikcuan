# BalikCuan — Frontend Web (Netlify)

Frontend standalone BalikCuan: Vite + React + TypeScript. Bicara langsung ke
Supabase (Auth + Postgres + RLS) dari browser — tanpa proxy. Database, akun,
dan data sama persis dengan aplikasi yang sebelumnya jalan di Muse
(artifact "Generator Link").

- Supabase project: `balikcuan` (`https://tzsnbgyqedoxlsrgzfjo.supabase.co`)
- Frontend hanya memakai **publishable anon key** (aman di browser; keamanan
  dari Supabase Auth + Row Level Security).
- Service-role key dan rahasia sinkronisasi worker **tidak pernah** ada di sini.

## Menjalankan lokal

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di dist/
```

## Environment variables (opsional)

Tanpa env, aplikasi memakai URL + anon key bawaan di `src/supabaseClient.ts`.
Untuk override, isi di Netlify (**Site settings → Environment variables**):

| Variabel | Isi |
|---|---|
| `VITE_SUPABASE_URL` | `https://tzsnbgyqedoxlsrgzfjo.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | publishable anon key Supabase |

Contoh ada di `.env.example`.

## Deploy ke Netlify — 3 jalur

Konfigurasi build sudah ada di `netlify.toml` (build `npm run build`,
publish `dist`, redirect SPA `/* → /index.html`).

### Jalur 1 — Netlify CLI (pakai token)

1. Buat Personal Access Token di Netlify: **User settings → Applications →
   Personal access tokens → New access token**.
2. Di folder proyek ini:

```bash
npm install
npm run build
npx netlify-cli deploy --prod --dir=dist --auth=<TOKEN>
```

Deploy pertama akan meminta membuat site baru (pilih tim, nama site bebas,
mis. `balikcuan`). Catat URL hasilnya, mis. `https://balikcuan.netlify.app`.

### Jalur 2 — GitHub auto-deploy

1. Push folder ini ke repo GitHub.
2. Di Netlify: **Add new site → Import an existing project → GitHub**, pilih repo.
3. Build command dan publish directory terbaca otomatis dari `netlify.toml`.
4. Setiap push ke branch utama otomatis deploy ulang.

### Jalur 3 — Drag & drop manual

1. `npm install && npm run build`
2. Buka https://app.netlify.com/drop lalu seret folder `dist/` ke sana.
3. Untuk update, seret ulang folder `dist/` hasil build terbaru.

## Setelah URL Netlify diketahui — WAJIB

Supabase Auth harus tahu alamat baru, kalau tidak link konfirmasi email dan
reset kata sandi akan mendarat di alamat lama:

1. Buka Supabase Dashboard → project `balikcuan` → **Authentication → URL Configuration**.
2. **Site URL**: ganti ke URL Netlify, mis. `https://balikcuan.netlify.app`
3. **Redirect URLs**: tambahkan URL Netlify yang sama (boleh tetap simpan URL
   lama sebagai cadangan selama masa transisi). Jangan pakai wildcard `https://**`.
4. Tes: daftar akun baru pakai email lain → klik link konfirmasi → harus
   mendarat di layar "Email berhasil dikonfirmasi".

Aplikasi sendiri tidak perlu diubah: alamat redirect dihitung dinamis dari
`window.location.origin + window.location.pathname`.

## Catatan

- Data pesanan/komisi diperbarui 1x sehari pukul 08.00 WIB oleh worker di VPS
  (unduh Conversion Report Shopee → impor ke Supabase). Frontend hanya membaca.
- Admin juga bisa impor CSV Conversion Report manual dari halaman Admin.
- Pengajuan penarikan dibayar manual oleh admin (status: Diajukan → Disetujui
  → Ditransfer / Ditolak).
