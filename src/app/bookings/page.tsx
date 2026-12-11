import Link from "next/link";
import { formatDate, formatIDR } from "@/lib/format";
import { loadTrips } from "@/lib/data/trips";
import { BookingService } from "@/lib/domain/booking";
import type { BookingRecord } from "@/lib/domain/booking";

/**
 * /bookings — reads from BookingService on the server instead of fetching
 * the API over HTTP: no absolute URL, so the page works on any host
 * (localhost, LAN IP, or production domain) and any protocol.
 */
export const dynamic = "force-dynamic";

async function fetchBookings(): Promise<BookingRecord[]> {
  const bookings = await new BookingService().list();
  return bookings.map((b) => b.toJSON());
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
