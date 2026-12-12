This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Environment Variables

Salin `.env.example` menjadi `.env.local`, lalu isi nilainya:

```bash
cp .env.example .env.local
```

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Ya | URL project Supabase. Dipakai di sisi server dan klien. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ya | Anon key publik Supabase; keamanan data dijaga oleh RLS. |
| `SUPABASE_DB_URL` | Hanya lokal | Koneksi Postgres untuk `npm run db:apply` / `npm run db:seed`. Jangan diisi di Vercel. |

## Deploy on Vercel

Halaman publik (`/`, `/layanan`, `/layanan/[slug]`, `sitemap.xml`) membaca katalog dari
Supabase saat proses build. Karena itu `NEXT_PUBLIC_SUPABASE_URL` dan
`NEXT_PUBLIC_SUPABASE_ANON_KEY` **wajib** diisi di Vercel — jika tidak, build gagal dengan
`Error: supabaseUrl is required.`

Langkah:

1. Project -> **Settings -> Environment Variables**.
2. Tambahkan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Set **Environments** ke **All Environments** (Production, Preview, Development).
4. **Redeploy** — perubahan env var hanya berlaku pada deployment baru.

Jangan menambahkan `SUPABASE_DB_URL` ke Vercel; variabel itu hanya untuk skrip lokal.

Referensi: [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying).

