# Nusantara Open Trip

Booking open trip wisata terkenal Indonesia — Bromo, Dieng, Labuan Bajo, Raja
Ampat, Bali, Rinjani, Yogyakarta, dan Kawah Ijen. Satu harga per orang, jadwal
keberangkatan jelas, kuota terlihat sebelum booking.

Proyek portofolio untuk latihan assessment Software Engineer Intern ASTRNT
(deadline assessment: 13 Desember 2026). Dibangun dengan **Next.js App Router
+ TypeScript**, dengan OOP sebagai inti arsitektur domainnya.

> **Sample data — replace before launch.** Harga, jadwal, kuota, dan foto di
> repo ini adalah contoh untuk demo portofolio, bukan penawaran penjualan
> sungguhan. Tidak ada testimoni, metrik, atau nama pelanggan yang dibuat-buat
> di repo ini.

## Menjalankan

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # build produksi (SSG + SSR)
npm run start   # jalankan hasil build
npm run lint    # eslint (next/core-web-vitals)
npm run typecheck
```

## Arsitektur

```
src/
  app/
    page.tsx                 # /            — SSG
    trips/page.tsx           # /trips       — SSR (searchParams)
    trips/[slug]/page.tsx    # /trips/[slug] — SSG via generateStaticParams
    bookings/page.tsx        # /bookings    — SSR, baca GET /api/bookings
    booking/success/page.tsx # /booking/success?code=NOT-XXXX
    api/
      trips/route.ts         # GET /api/trips
      trips/[slug]/route.ts  # GET /api/trips/[slug]
      bookings/route.ts      # GET /api/bookings, POST /api/bookings
  components/
    BookingForm.tsx          # form booking (client) + rincian harga live
    TripExplorer.tsx         # filter pulau/harga di beranda (client)
    icons.tsx                # satu set ikon SVG (tanpa emoji)
  lib/
    domain/
      trip.ts                # class Trip, TripSchedule
      pricing.ts             # class PriceCalculator
      booking.ts             # class Booking, BookingError, BookingService
    data/trips.ts            # katalog 8 trip + loadTrips() (terapkan booking)
    format.ts                # format IDR, tanggal id-ID, URL gambar
data/bookings.json           # penyimpanan booking (demo — lihat di bawah)
```

### OOP di domain (`src/lib/domain/`)

| Class | Tanggung jawab |
| --- | --- |
| `Trip` | Data satu trip; `scheduleOn(date)`, `availableSchedules()`, `durationLabel`. |
| `TripSchedule` | Satu jadwal keberangkatan; `remainingSeats()`, `isFull()`, `canBook(pax)`, `reserve(pax)` — kuota tidak bisa dilanggar dari luar class. |
| `PriceCalculator` | Satu-satunya tempat aturan harga: diskon grup 5% untuk 4+ orang, biaya layanan 5%. Dipakai API dan form, jadi totalnya tidak pernah berbeda. |
| `Booking` | Dibuat hanya lewat `Booking.create()` yang memvalidasi dulu; `generateCode()` menghasilkan kode `NOT-XXXXXX`. |
| `BookingService` | Use-case booking: cari trip → cek jadwal → cek kuota → reserve → hitung harga → simpan. Melempar `BookingError` dengan status HTTP. |
| `BookingError` | Error dengan status (400 validasi, 404 trip/tanggal, 409 kuota penuh). |

### Data & persistence (demo)

Booking disimpan di `data/bookings.json` di server. Ini **bukan** desain
produksi — untuk produksi gunakan database (mis. Postgres + Prisma) dan jangan
pernah menulis file dari handler API. Di sini sengaja dipakai supaya alur
booking bisa dicoba end-to-end tanpa setup database, dan supaya kuota yang
terbaca di halaman selalu konsisten dengan booking yang sudah dibuat
(`loadTrips()` menerapkan booking tersimpan ke `TripSchedule`).

## API (REST)

| Method & path | Keterangan | Status |
| --- | --- | --- |
| `GET /api/trips` | List trip. Query: `?island=Jawa`, `?maxPrice=1000000`, `?q=bromo` | 200, 400 (`maxPrice` bukan angka) |
| `GET /api/trips/[slug]` | Satu trip | 200, 404 |
| `GET /api/bookings` | List booking (terbaru dulu). `?code=NOT-XXXX` → satu booking | 200, 404 |
| `POST /api/bookings` | Body `{ name, contact, tripSlug, date, pax }` | 201, 400 validasi, 404 trip/tanggal, 409 kuota penuh |

Contoh:

```bash
curl http://localhost:3000/api/trips?island=Jawa
curl -X POST http://localhost:3000/api/bookings \
  -H 'Content-Type: application/json' \
  -d '{"name":"Aries Ardyaksa","contact":"aries@example.com","tripSlug":"bromo-sunrise","date":"2026-12-19","pax":2}'
```

## Alur booking

Pilih trip → pilih tanggal → isi jumlah peserta → form nama & kontak → rincian
harga dihitung `PriceCalculator` → `POST /api/bookings` → halaman sukses
dengan kode booking (`NOT-XXXXXX`), rincian, dan total.

## Pemetaan materi tes

### Prioritas 1 — JavaScript & TypeScript

| Materi | Di repo ini |
| --- | --- |
| TypeScript strict, type & interface | `tsconfig.json` (`strict: true`); `TripInput`, `BookingInput`, `PriceBreakdown` |
| Class, encapsulation, method | `Trip`, `TripSchedule`, `PriceCalculator`, `Booking`, `BookingService` — state privat (`_booked`), perubahan lewat method |
| Generics / utility | `Booking.fromRecord()`, `Promise<Trip[]>`, `Record<string, string>` di form; `Array<T>` di filter |
| Async/await, fetch, error handling | API routes (`async` handler + `try/catch` + `BookingError`), `fetch()` di `BookingForm` |
| Array methods, destructuring, spread | `filter`/`map`/`find` di `loadTrips`, `TripExplorer`, `TripsPage` |
| Closure / pure function | `formatIDR`, `formatDate`, `tripImage` di `lib/format.ts` |

### Prioritas 2 — Git

Workflow repo ini: commit kecil dan bermakna, bukan satu commit raksasa.

| Commit | Isi |
| --- | --- |
| 1. scaffold | `package.json`, `tsconfig`, `next.config`, eslint, `.gitignore` |
| 2. domain | Class OOP (`trip`, `pricing`, `booking`) + data 8 trip |
| 3. pages | Home SSG, `/trips` SSR, detail trip SSG, `BookingForm`, `TripExplorer` |
| 4. api | Route API trips/bookings, halaman sukses & daftar booking |
| 5. polish | README + pemetaan materi, audit antislop, perbaikan build |

Lihat `git log --oneline` untuk riwayatnya. Aturan yang dipakai: satu commit =
satu perubahan yang bisa dijelaskan dalam satu kalimat; commit sebelum push;
tidak ada secret di repo (tidak ada API key/token di kode).

### Prioritas 4 — Next.js App Router, SSG/SSR, HTTP/REST

| Konsep | Di repo ini |
| --- | --- |
| App Router | Struktur `src/app/` — folder = route, `page.tsx` = UI, `route.ts` = API |
| SSG | `/` (`force-static`) dan `/trips/[slug]` (`generateStaticParams`) — konten sama untuk semua orang, di-build sekali |
| SSR | `/trips` (`force-dynamic` + `searchParams`) dan `/bookings` (baca API dengan `no-store`) — hasil bergantung pada request |
| Dynamic route | `/trips/[slug]`, `/api/trips/[slug]` |
| Route Handler (REST) | `src/app/api/*` — GET list/detail, POST create, status 201/400/404/409 |
| Server vs Client Component | Page (server) + `BookingForm`/`TripExplorer` (`"use client"`) — interaktivitas hanya di mana dibutuhkan |
| Metadata & layout | `layout.tsx` (font, `<html lang="id">`, header/footer), `metadata` per app |
| `next/font` | Inter via `next/font/google`; display face Cabinet Grotesk via Fontshare |

## Desain (antislop-design)

Skill `antislop-design` diterapkan dan diaudit sebelum rilis (lihat
`docs/AUDIT.md` untuk hasil per item). Ringkasnya: brand hue `#7F1D1D`
oxblood dari tabel domain hospitality di skill; display face Cabinet Grotesk +
body Inter; headline solid tanpa gradient; tanpa grid 3 kolom yang identik
(beranda memakai hero asimetris + strip full-bleed + kartu 2 kolom);
tanpa emoji sebagai ikon (satu set SVG); navbar solid dengan border (tanpa
glassmorphism); hover hanya warna/bayangan (tanpa `hover:scale`); tombol
`rounded-md`, kartu `rounded-lg`; label di semua form control; `alt` di semua
gambar; `prefers-reduced-motion` didukung; kontras body ≥ 4.5:1.

## Lisensi

MIT — bebas dipakai untuk belajar dan portofolio.
