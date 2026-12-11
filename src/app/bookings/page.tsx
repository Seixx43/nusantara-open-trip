import Link from "next/link";
import { headers } from "next/headers";
import { formatDate, formatIDR } from "@/lib/format";
import { loadTrips } from "@/lib/data/trips";
import type { BookingRecord } from "@/lib/domain/booking";

/**
 * /bookings — reads from the REST API, not from the store directly.
 * The page is dynamic (force-dynamic) and fetches GET /api/bookings with
 * no-store, so it always shows the latest bookings. The base URL is built
 * from the incoming request headers, so it works in dev and in production.
 */
export const dynamic = "force-dynamic";

async function fetchBookings(): Promise<BookingRecord[]> {
  const host = (await headers()).get("host") ?? "localhost:3000";
  const protocol = host.startsWith("localhost") ? "http" : "https";
  const response = await fetch(`${protocol}://${host}/api/bookings`, {
    cache: "no-store",
  });
  if (!response.ok) return [];
  const data = (await response.json()) as { bookings: BookingRecord[] };
  return data.bookings ?? [];
}

export default async function BookingsPage() {
  const bookings = await fetchBookings();
  const trips = await loadTrips();
  const tripNames = new Map(trips.map((t) => [t.slug, t.name]));

  return (
    <section className="section-narrow">
      <h1>Booking saya</h1>
      <p className="lede">
        Semua booking kamu dalam satu tempat. Simpan kode booking — kode itu
        yang kamu tunjukkan saat check-in di meeting point.
      </p>
      {bookings.length === 0 ? (
        <div className="card" style={{ padding: "1.5rem" }}>
          <p style={{ marginBottom: "0.5rem" }}>
            Belum ada booking. Pilih trip dulu, lalu isi form booking.
          </p>
          <Link href="/trips" className="btn btn-primary">
            Lihat semua trip
          </Link>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {bookings.map((b) => (
            <article key={b.code} className="card" style={{ padding: "1.25rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "1rem",
                  flexWrap: "wrap",
                }}
              >
                <h2 style={{ fontSize: "1.125rem", margin: 0 }}>{b.code}</h2>
                <span className="badge badge-brand">{formatIDR(b.total)}</span>
              </div>
              <p style={{ margin: "0.5rem 0 0" }}>
                {b.name} · {b.pax} orang · {formatDate(b.date)}
              </p>
              <p style={{ color: "var(--muted)", margin: "0.25rem 0 0" }}>
                <Link href={`/trips/${b.tripSlug}`}>
                  {tripNames.get(b.tripSlug) ?? b.tripSlug}
                </Link>{" "}
                · {new Date(b.createdAt).toLocaleString("id-ID")}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
