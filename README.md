# PremiumStore - Apps Premium Store with QRIS Auto-Buy

Marketplace aplikasi premium siap pakai dengan **landing page**, **katalog**, **product list**, **auto-buy via QRIS**, **inventory management**, dan **admin panel**.

Stack: **Next.js 14 (App Router) + TypeScript + Tailwind + Prisma (SQLite) + JWT auth**.

## Fitur

### Sisi Toko (publik)
- **Landing page** premium (hero, fitur, kategori, featured products, CTA).
- **Katalog** produk per kategori.
- **Product list** dengan filter kategori, pencarian, dan sorting harga/rating.
- **Product detail** dengan tombol beli.
- **Order page** dengan QR QRIS dinamis, polling status auto, countdown 30 menit.
- **Cek pesanan** dengan kode referensi.

### Sisi Admin (proteksi JWT)
- **Login admin** (cookie httpOnly).
- **Dashboard** ringkasan: produk, pesanan, pendapatan, stok.
- **CRUD Produk** (create/edit/delete + featured + active toggle).
- **CRUD Kategori**.
- **Inventory**: tambah stok dalam batch (1 baris = 1 unit), hapus stok.
- **Pesanan**: filter status, mark paid manual, batalkan, lihat produk yang dikirim.

### QRIS Auto-Buy
- Generate QRIS **dinamis** dari static merchant code (TLV + CRC16 sesuai standar BI).
- Tiap order dapat **unique amount** (price + 1..90 rupiah) untuk matching.
- 3 cara konfirmasi pembayaran:
  1. **Webhook** `/api/qris/webhook` (provider POST ke sini).
  2. **Polling** ke gateway OkeConnect / OrderKuota (set `QRIS_PROVIDER=okeconnect`).
  3. **Manual** (admin "Tandai Lunas").
- Setelah terdeteksi, sistem langsung **auto-deliver**: ambil 1 stock item, tandai used, update order DELIVERED.

## Setup

```bash
npm install
cp .env.example .env       # atau pakai .env yang sudah ada
npm run db:push            # buat database SQLite
npm run db:seed            # seed admin + 12 produk + 5 stok per produk
npm run dev
```

Buka `http://localhost:3000`.

Admin panel: `http://localhost:3000/admin/login`
- Email: `admin@store.com`
- Password: `admin123` (ganti via env)

## Konfigurasi QRIS

Edit `.env`:

```
QRIS_STATIC_CODE="000201010211...6304XXXX"   # static QRIS dari penerbit
QRIS_PROVIDER="okeconnect"                    # manual | okeconnect
QRIS_MERCHANT_ID="ABC123"
QRIS_API_KEY="xxxxx"
QRIS_WEBHOOK_SECRET="ganti-dengan-rahasia"
```

### Mode 1: OkeConnect / OrderKuota (auto polling)
Set `QRIS_PROVIDER=okeconnect` dan isi `QRIS_MERCHANT_ID` + `QRIS_API_KEY`. Sistem akan otomatis cek mutasi setiap polling status.

### Mode 2: Webhook
Provider QRIS Anda POST ke:
```
POST {APP_URL}/api/qris/webhook
{
  "amount": 35013,
  "reference": "ORD-XXXX-XXXX",
  "secret": "<QRIS_WEBHOOK_SECRET>"
}
```
Atau kirim secret di header `X-Webhook-Secret`.

### Mode 3: Manual
Set `QRIS_PROVIDER=manual`. Setelah pembeli kirim bukti, admin buka `/admin/orders/{ref}` lalu klik **Tandai Lunas & Kirim**.

## Struktur

```
src/
  app/
    (site)/                # public site (landing, catalog, products, order)
    admin/                 # admin panel
    api/                   # API routes (orders, qris webhook, admin CRUD)
  components/site/         # navbar, footer, product card
  lib/                     # db, auth, qris, orders, utils
  middleware.ts            # admin route protection
prisma/
  schema.prisma
  seed.ts
```

## Production

- Ganti `DATABASE_URL` ke PostgreSQL/MySQL untuk production.
- Set `JWT_SECRET` ke string acak panjang.
- Set `ADMIN_EMAIL` & `ADMIN_PASSWORD` saat seed pertama, lalu hapus dari env.
- Deploy ke Vercel / VPS Anda. Build command: `npm run build`.
