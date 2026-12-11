import Link from "next/link";
import { loadTrips } from "@/lib/data/trips";
import { formatDate, formatIDR, tripImage } from "@/lib/format";

/**
 * /trips — SSR.
 * This page reads searchParams, so it MUST render on the server for every
 * request: `force-dynamic` disables static prerendering here.
 *
 * SSG vs SSR, in one place:
 * - Home (/) and /trips/[slug] are SSG: same content for everyone, built
 *   once, served fast from cache.
 * - This page is SSR: the result depends on the query (?island=Jawa,
 *   ?maxPrice=1000000), which is only known when the request arrives.
 */
export const dynamic = "force-dynamic";

export default async function TripsPage({
  searchParams,
}: {
  searchParams: { island?: string; maxPrice?: string; q?: string };
}) {
  const all = await loadTrips();
  let trips = all;
  if (searchParams.island) {
    trips = trips.filter(
      (t) => t.island.toLowerCase() === searchParams.island!.toLowerCase(),
    );
  }
  if (searchParams.q) {
    const q = searchParams.q.toLowerCase();
    trips = trips.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.province.toLowerCase().includes(q),
    );
  }
  if (searchParams.maxPrice) {
    const max = Number(searchParams.maxPrice);
    if (!Number.isNaN(max)) trips = trips.filter((t) => t.basePrice <= max);
  }

  return (
    <section className="section">
      <h1>Semua trip</h1>
      <p className="lede">
        Halaman ini di-render di server setiap kali dibuka (SSR), karena
        hasilnya bergantung pada query di URL — coba{" "}
        <a href="/trips?island=Jawa">?island=Jawa</a> atau{" "}
        <a href="/trips?maxPrice=1000000">?maxPrice=1000000</a>.
      </p>
      <p aria-live="polite">
        Menampilkan {trips.length} dari {all.length} trip.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(20rem, 1fr))",
          gap: "1.25rem",
        }}
      >
        {trips.map((trip) => {
          const next = trip
            .availableSchedules()
            .sort((a, b) => a.date.localeCompare(b.date))[0];
          return (
            <article key={trip.slug} className="card">
              <img
                src={tripImage(trip.imageSeed, 800, 500)}
                alt={`Pemandangan di ${trip.name}`}
                width={800}
                height={500}
                loading="lazy"
              />
              <div style={{ padding: "1.25rem" }}>
                <span className="badge">{trip.island}</span>{" "}
                <span className="badge">
                  {trip.durationLabel}
                </span>
                <h2 style={{ marginTop: "0.5rem", fontSize: "1.25rem" }}>
                  <Link
                    href={`/trips/${trip.slug}`}
                    style={{ color: "var(--ink)", textDecoration: "none" }}
                  >
                    {trip.name}
                  </Link>
                </h2>
                <p style={{ color: "var(--muted)" }}>
                  {trip.shortDescription}
                </p>
                <p>
                  <strong>{formatIDR(trip.basePrice)}</strong>
                  <span style={{ color: "var(--muted)" }}> /orang</span>
                </p>
                <p style={{ color: "var(--muted)", fontSize: "0.875rem" }}>
                  {next
                    ? `Jadwal terdekat: ${formatDate(next.date)} (sisa ${next.remainingSeats()} kursi)`
                    : "Semua jadwal penuh"}
                </p>
                <Link href={`/trips/${trip.slug}`} className="btn btn-primary">
                  Lihat detail
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      {trips.length === 0 && (
        <p>
          Tidak ada trip yang cocok. <Link href="/trips">Reset filter</Link>.
        </p>
      )}
    </section>
  );
}
