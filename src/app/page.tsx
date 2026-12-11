import Link from "next/link";
import Image from "next/image";
import { loadTrips } from "@/lib/data/trips";
import { formatIDR, tripImage } from "@/lib/format";
import TripExplorer from "@/components/TripExplorer";
import { CheckIcon } from "@/components/icons";

/**
 * Home — SSG.
 * This page has no searchParams and no dynamic data source, so Next.js
 * prerenders it once at build time (static). The trip list is generated
 * from the catalogue at build; availability is refreshed on the trip
 * detail page and through the API.
 */
export const dynamic = "force-static";

export default async function HomePage() {
  const trips = await loadTrips();
  const featured = trips[0];
  const islands = [...new Set(trips.map((t) => t.island))];

  return (
    <>
      {/* Hero: asymmetric two-column split, one dominant element. */}
      <section
        className="section"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(18rem, 1fr))",
          gap: "2.5rem",
          alignItems: "center",
          paddingTop: "4rem",
          paddingBottom: "4rem",
        }}
      >
        <div style={{ maxWidth: "34rem" }}>
          <p
            className="badge badge-brand"
            style={{ marginBottom: "1rem" }}
          >
            Open trip Indonesia
          </p>
          <h1>Berangkat bareng, harga jelas.</h1>
          <p className="lede">
            Open trip ke destinasi terkenal Indonesia — Bromo, Labuan Bajo,
            Raja Ampat, sampai Rinjani. Satu harga per orang, jadwal
            keberangkatan jelas, kuota terbatas per trip.
          </p>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link href="/trips" className="btn btn-primary">
              Lihat semua trip
            </Link>
            <Link href="/bookings" className="btn btn-secondary">
              Cek booking saya
            </Link>
          </div>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: "1.5rem 0 0",
              display: "grid",
              gap: "0.5rem",
            }}
          >
            {[
              "Harga per orang, tanpa biaya tersembunyi",
              "Jadwal dan kuota terlihat sebelum booking",
              "Kode booking langsung setelah bayar — demo, tanpa pembayaran",
            ].map((line) => (
              <li
                key={line}
                style={{
                  display: "flex",
                  gap: "0.5rem",
                  alignItems: "flex-start",
                }}
              >
                <span style={{ color: "var(--brand)", flexShrink: 0 }}>
                  <CheckIcon size={18} />
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
        <figure style={{ margin: 0 }} className="card">
          <Image
            src={tripImage(featured.imageSeed, 1000, 700)}
            alt={`Pemandangan di ${featured.name}`}
            width={1000}
            height={700}
            priority
          />
          <figcaption
            style={{
              padding: "1rem 1.25rem",
              display: "flex",
              justifyContent: "space-between",
              gap: "1rem",
              alignItems: "baseline",
              flexWrap: "wrap",
            }}
          >
            <span>
              <strong>{featured.name}</strong> — {featured.province}
              <br />
              <span style={{ color: "var(--muted)", fontSize: "0.875rem" }}>
                {featured.durationLabel} · mulai {formatIDR(featured.basePrice)}
                /orang
              </span>
            </span>
            <Link href={`/trips/${featured.slug}`} className="btn btn-primary">
              Booking
            </Link>
          </figcaption>
        </figure>
      </section>

      {/* Full-bleed break: island strip. */}
      <section
        style={{
          background: "var(--brand)",
          color: "#ffffff",
          padding: "2rem 1.25rem",
        }}
      >
        <div
          style={{
            maxWidth: "72rem",
            margin: "0 auto",
            display: "flex",
            gap: "1.5rem",
            flexWrap: "wrap",
            alignItems: "baseline",
          }}
        >
          <h2 style={{ color: "#ffffff", margin: 0 }}>
            {trips.length} trip · {islands.length} pulau
          </h2>
          <p style={{ margin: 0, color: "#fecaca" }}>
            {islands.join(" · ")}
          </p>
        </div>
      </section>

      <section className="section">
        <h2>Semua open trip</h2>
        <p className="lede">
          Filter berdasarkan pulau atau harga maksimal. Setiap kartu
          menampilkan jadwal terdekat yang masih punya kursi.
        </p>
        <p className="sample-note">
          Sample data — replace before launch: harga, jadwal, dan kuota di
          bawah ini adalah contoh untuk demo portofolio.
        </p>
        <TripExplorer trips={trips.map((t) => t.toJSON())} />
      </section>

      <section className="section-narrow" style={{ paddingTop: "1rem" }}>
        <h2>Kenapa open trip?</h2>
        <p>
          Open trip menggabungkan peserta dari mana saja ke dalam satu
          keberangkatan, jadi harganya lebih murah daripada private trip dan
          kamu berangkat bareng orang baru. Di sini setiap trip menampilkan
          meeting point, itinerary harian, dan sisa kuota sebelum kamu booking
          — tidak ada harga yang baru muncul di akhir.
        </p>
        <Link href="/trips" className="btn btn-primary">
          Cari trip
        </Link>
      </section>
    </>
  );
}
