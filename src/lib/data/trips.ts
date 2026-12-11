/**
 * Sample data — replace before launch.
 *
 * These 8 open trips are realistic examples for the portfolio demo: real
 * destinations, plausible prices in IDR, meeting points and itineraries.
 * Dates are departures in Dec 2026 – Feb 2027. No bookings, customers or
 * reviews are invented — the bookings file starts empty.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { Trip, type TripInput } from "../domain/trip";
import type { BookingRecord } from "../domain/booking";

const TRIPS: TripInput[] = [
  {
    slug: "bromo-sunrise",
    name: "Bromo Sunrise",
    island: "Jawa",
    province: "Jawa Timur",
    days: 2,
    nights: 1,
    basePrice: 850000,
    meetingPoint: "Stasiun Malang, 23.00 WIB",
    shortDescription:
      "Sunrise di Penanjakan, lautan pasir, dan kawah Bromo dengan jeep 4x4.",
    description:
      "Open trip dua hari ke Gunung Bromo: berangkat malam dari Malang, mengejar sunrise di Penanjakan, turun ke lautan pasir dan kawah, lalu mampir ke Bukit Teletubbies sebelum pulang. Cocok untuk pendakian pertama yang santai.",
    highlights: [
      "Sunrise Penanjakan",
      "Jeep 4x4 lautan pasir",
      "Kawah Bromo",
      "Bukit Teletubbies",
    ],
    itinerary: [
      "Hari 1 — 23.00: Kumpul di Stasiun Malang, berangkat ke Cemoro Lawang.",
      "Hari 2 — 03.00: Jeep ke Penanjakan, sunrise dan sarapan di lautan pasir.",
      "Hari 2 — 08.00: Naik ke kawah Bromo, lanjut Bukit Teletubbies.",
      "Hari 2 — 15.00: Kembali ke Malang, trip selesai.",
    ],
    imageSeed: "bromo",
    schedules: [
      { date: "2026-12-19", quota: 20 },
      { date: "2026-12-26", quota: 20 },
      { date: "2027-01-02", quota: 20 },
      { date: "2027-01-16", quota: 20 },
    ],
  },
  {
    slug: "dieng-plateau",
    name: "Dieng Plateau",
    island: "Jawa",
    province: "Jawa Tengah",
    days: 2,
    nights: 1,
    basePrice: 750000,
    meetingPoint: "Stasiun Yogyakarta, 22.00 WIB",
    shortDescription:
      "Kawah Sikidang, Telaga Warna, dan sunrise Sikunir di dataran tinggi Dieng.",
    description:
      "Dataran tinggi Dieng di ketinggian 2.000 mdpl: kawah belerang Sikidang, Telaga Warna yang berubah warna, Candi Arjuna, dan sunrise dari Bukit Sikunir. Udara dingin, jalan santai, cocok untuk akhir pekan.",
    highlights: [
      "Sunrise Sikunir",
      "Telaga Warna",
      "Kawah Sikidang",
      "Candi Arjuna",
    ],
    itinerary: [
      "Hari 1 — 22.00: Kumpul di Stasiun Yogyakarta, berangkat ke Dieng.",
      "Hari 2 — 04.30: Sunrise di Bukit Sikunir.",
      "Hari 2 — 08.00: Kawah Sikidang, Telaga Warna, dan Candi Arjuna.",
      "Hari 2 — 16.00: Kembali ke Yogyakarta, trip selesai.",
    ],
    imageSeed: "dieng",
    schedules: [
      { date: "2026-12-20", quota: 16 },
      { date: "2027-01-03", quota: 16 },
      { date: "2027-01-17", quota: 16 },
    ],
  },
  {
    slug: "labuan-bajo-padar",
    name: "Labuan Bajo & Pulau Padar",
    island: "Nusa Tenggara",
    province: "Nusa Tenggara Timur",
    days: 3,
    nights: 2,
    basePrice: 2450000,
    meetingPoint: "Bandara Komodo, Labuan Bajo, 08.00 WITA",
    shortDescription:
      "Sailing tiga hari: Padar, Pink Beach, Pulau Komodo, dan snorkeling Manta Point.",
    description:
      "Tiga hari berlayar dari Labuan Bajo: trekking pagi di Pulau Padar, snorkeling di Pink Beach dan Manta Point, melihat komodo di Pulau Komodo, dan sunset di atas kapal. Menginap di kapal, makan tiga kali sehari sudah termasuk.",
    highlights: [
      "Trekking Pulau Padar",
      "Pink Beach",
      "Pulau Komodo",
      "Snorkeling Manta Point",
    ],
    itinerary: [
      "Hari 1 — 08.00: Check-in kapal, berlayar ke Pulau Kelor dan snorkeling.",
      "Hari 2 — 05.00: Trekking Padar saat sunrise, lanjut Pink Beach dan Manta Point.",
      "Hari 2 — Sore: Pulau Komodo, sunset di Kalong.",
      "Hari 3 — 07.00: Snorkeling terakhir, kembali ke Labuan Bajo siang hari.",
    ],
    imageSeed: "padar",
    schedules: [
      { date: "2026-12-24", quota: 12 },
      { date: "2027-01-09", quota: 12 },
      { date: "2027-01-23", quota: 12 },
      { date: "2027-02-06", quota: 12 },
    ],
  },
  {
    slug: "raja-ampat",
    name: "Raja Ampat",
    island: "Papua",
    province: "Papua Barat Daya",
    days: 4,
    nights: 3,
    basePrice: 5900000,
    meetingPoint: "Bandara Sorong, 09.00 WIT",
    shortDescription:
      "Wayag, Piaynemo, dan snorkeling di salah satu terumbu karang terkaya di dunia.",
    description:
      "Empat hari di Raja Ampat: panorama karst Wayag dan Piaynemo, snorkeling di Arborek dan Yenbuba, serta desa wisata dengan homestay lokal. Perjalanan jauh, tapi pemandangan bawah lautnya tidak ada tandingannya di Indonesia.",
    highlights: [
      "Panorama Wayag",
      "Piaynemo",
      "Snorkeling Arborek",
      "Desa wisata Yenbuba",
    ],
    itinerary: [
      "Hari 1 — 09.00: Penyeberangan Sorong–Waisai, check-in homestay.",
      "Hari 2 — Pagi: Piaynemo, siang snorkeling Yenbuba.",
      "Hari 3 — Sehari penuh ke Wayag.",
      "Hari 4 — 07.00: Snorkeling Arborek, kembali ke Sorong.",
    ],
    imageSeed: "rajaampat",
    schedules: [
      { date: "2027-01-15", quota: 10 },
      { date: "2027-02-12", quota: 10 },
    ],
  },
  {
    slug: "bali-ubud-uluwatu",
    name: "Bali Ubud & Uluwatu",
    island: "Bali",
    province: "Bali",
    days: 3,
    nights: 2,
    basePrice: 1450000,
    meetingPoint: "Bandara Ngurah Rai, 09.00 WITA",
    shortDescription:
      "Sawah Tegalalang, pura Uluwatu, tari Kecak, dan pantai selatan Bali.",
    description:
      "Tiga hari santai di Bali: sawah berundak Tegalalang, hutan monyet Ubud, air terjun Tegenungan, pura Uluwatu saat sunset, dan tari Kecak. Menginap di Ubud, transportasi dan tiket masuk sudah termasuk.",
    highlights: [
      "Sawah Tegalalang",
      "Pura Uluwatu",
      "Tari Kecak",
      "Air terjun Tegenungan",
    ],
    itinerary: [
      "Hari 1 — 09.00: Tegalalang dan Ubud, check-in hotel.",
      "Hari 2 — Air terjun Tegenungan, desa Penglipuran.",
      "Hari 3 — Pura Uluwatu, tari Kecak saat sunset, kembali ke bandara.",
    ],
    imageSeed: "bali",
    schedules: [
      { date: "2026-12-18", quota: 18 },
      { date: "2026-12-27", quota: 18 },
      { date: "2027-01-10", quota: 18 },
      { date: "2027-01-24", quota: 18 },
    ],
  },
  {
    slug: "rinjani-summit",
    name: "Rinjani Summit",
    island: "Nusa Tenggara",
    province: "Nusa Tenggara Barat",
    days: 4,
    nights: 3,
    basePrice: 2950000,
    meetingPoint: "Sembalun, Lombok, 07.00 WITA",
    shortDescription:
      "Pendakian ke puncak 3.726 mdpl, Danau Segara Anak, dan sunrise di atas awan.",
    description:
      "Pendakian empat hari ke puncak Rinjani (3.726 mdpl) lewat Sembalun: savana, Pelawangan, summit attack sebelum fajar, lalu turun ke Danau Segara Anak dan pemandian air panas. Butuh kondisi fisik yang baik; porter dan tenda sudah termasuk.",
    highlights: [
      "Puncak 3.726 mdpl",
      "Danau Segara Anak",
      "Savana Sembalun",
      "Air panas alami",
    ],
    itinerary: [
      "Hari 1 — 07.00: Briefing dan trekking ke Pos 2 Sembalun.",
      "Hari 2 — Trekking ke Pelawangan Sembalun.",
      "Hari 3 — 02.00: Summit attack, turun ke Segara Anak.",
      "Hari 4 — Air panas, turun ke Senaru, trip selesai.",
    ],
    imageSeed: "rinjani",
    schedules: [
      { date: "2027-01-08", quota: 12 },
      { date: "2027-02-05", quota: 12 },
    ],
  },
  {
    slug: "yogyakarta-heritage",
    name: "Yogyakarta Heritage",
    island: "Jawa",
    province: "DI Yogyakarta",
    days: 2,
    nights: 1,
    basePrice: 650000,
    meetingPoint: "Stasiun Yogyakarta, 08.00 WIB",
    shortDescription:
      "Borobudur saat sunrise, Prambanan, dan jalan santai di Malioboro.",
    description:
      "Dua hari menyusuri warisan Yogyakarta: sunrise di Borobudur, Candi Prambanan, Keraton, dan malam di Malioboro. Trip paling santai di katalog ini — banyak jalan kaki ringan, banyak kuliner.",
    highlights: [
      "Sunrise Borobudur",
      "Candi Prambanan",
      "Keraton Yogyakarta",
      "Malioboro",
    ],
    itinerary: [
      "Hari 1 — 08.00: Berangkat ke Borobudur, sunrise dan keliling candi.",
      "Hari 1 — Sore: Prambanan, makan malam di Malioboro.",
      "Hari 2 — 08.00: Keraton dan Tamansari, pulang siang hari.",
    ],
    imageSeed: "yogyakarta",
    schedules: [
      { date: "2026-12-19", quota: 20 },
      { date: "2027-01-02", quota: 20 },
      { date: "2027-01-16", quota: 20 },
    ],
  },
  {
    slug: "ijen-blue-fire",
    name: "Kawah Ijen Blue Fire",
    island: "Jawa",
    province: "Jawa Timur",
    days: 2,
    nights: 1,
    basePrice: 950000,
    meetingPoint: "Stasiun Banyuwangi, 22.00 WIB",
    shortDescription:
      "Api biru tengah malam, danau kawah toska, dan sunrise di ketinggian 2.443 mdpl.",
    description:
      "Pendakian malam ke Kawah Ijen: melihat api biru (blue fire) sebelum fajar, danau kawah berwarna toska saat matahari terbit, lalu turun untuk sarapan dan mampir ke pantai. Masker gas disediakan; pendakian sekitar 3 km sekali jalan.",
    highlights: [
      "Blue fire",
      "Danau kawah toska",
      "Sunrise 2.443 mdpl",
      "Penambang belerang",
    ],
    itinerary: [
      "Hari 1 — 22.00: Kumpul di Stasiun Banyuwangi, ke Paltuding.",
      "Hari 2 — 01.00: Pendakian malam, blue fire, sunrise di kawah.",
      "Hari 2 — 09.00: Turun, sarapan, kembali ke Banyuwangi.",
    ],
    imageSeed: "ijen",
    schedules: [
      { date: "2026-12-26", quota: 14 },
      { date: "2027-01-09", quota: 14 },
      { date: "2027-01-23", quota: 14 },
    ],
  },
];

/**
 * Load all trips with live availability. Booked seats are derived from the
 * stored bookings file, so quota survives restarts without a database.
 * This is the same store the booking API writes to.
 */
export async function loadTrips(): Promise<Trip[]> {
  const trips = TRIPS.map((t) => new Trip(t));
  try {
    const raw = await fs.readFile(
      path.join(process.cwd(), "data", "bookings.json"),
      "utf-8",
    );
    const bookings = JSON.parse(raw) as BookingRecord[];
    for (const booking of bookings) {
      const trip = trips.find((t) => t.slug === booking.tripSlug);
      const schedule = trip?.scheduleOn(booking.date);
      if (schedule) {
        try {
          schedule.reserve(booking.pax);
        } catch {
          // Ignore over-booked legacy rows; the API enforces quota on write.
        }
      }
    }
  } catch {
    // No bookings file yet — every schedule is at full quota.
  }
  return trips;
}

/** Synchronous access to the static catalogue (no availability applied). */
export function getTripCatalogue(): Trip[] {
  return TRIPS.map((t) => new Trip(t));
}
