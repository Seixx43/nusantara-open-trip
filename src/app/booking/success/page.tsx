import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { formatDate, formatIDR } from "@/lib/format";
import { loadTrips } from "@/lib/data/trips";
import type { BookingRecord } from "@/lib/domain/booking";

/** /booking/success?code=NOT-XXXX — shows one booking via GET /api/bookings?code=. */
export const dynamic = "force-dynamic";

export default async function BookingSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;
  if (!code) notFound();

  const host = (await headers()).get("host") ?? "localhost:3000";
  const protocol = host.startsWith("localhost") ? "http" : "https";
  const response = await fetch(
    `${protocol}://${host}/api/bookings?code=${encodeURIComponent(code)}`,
    { cache: "no-store" },
  );
  if (!response.ok) notFound();
  const data = (await response.json()) as { booking: BookingRecord };
  const booking = data.booking;
  const trips = await loadTrips();
  const tripName =
    trips.find((t) => t.slug === booking.tripSlug)?.name ?? booking.tripSlug;

  return (
    <section className="section-narrow">
      <div className="card" style={{ padding: "2rem", textAlign: "left" }}>
        <span className="badge badge-ok" style={{ marginBottom: "1rem" }}>
          Booking berhasil
        </span>
        <h1 style={{ marginTop: "0.75rem" }}>Sampai jumpa di trip!</h1>
        <p className="lede">
          Booking kamu sudah tercatat. Simpan kode di bawah ini — tunjukkan
          saat check-in di meeting point.
        </p>
        <p
          style={{
            fontFamily: "var(--display)",
            fontSize: "2rem",
            fontWeight: 800,
            letterSpacing: "0.04em",
            margin: "1rem 0",
          }}
        >
          {booking.code}
        </p>
        <dl style={{ display: "grid", gap: "0.5rem", margin: "0 0 1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <dt>Nama</dt>
            <dd style={{ margin: 0 }}>{booking.name}</dd>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <dt>Trip</dt>
            <dd style={{ margin: 0 }}>
              <Link href={`/trips/${booking.tripSlug}`}>{tripName}</Link>
            </dd>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <dt>Tanggal</dt>
            <dd style={{ margin: 0 }}>{formatDate(booking.date)}</dd>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <dt>Peserta</dt>
            <dd style={{ margin: 0 }}>{booking.pax} orang</dd>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: "1px solid var(--line)",
              paddingTop: "0.5rem",
              fontWeight: 700,
            }}
          >
            <dt>Total</dt>
            <dd style={{ margin: 0 }}>{formatIDR(booking.total)}</dd>
          </div>
        </dl>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link href="/bookings" className="btn btn-primary">
            Lihat semua booking
          </Link>
          <Link href="/trips" className="btn btn-secondary">
            Cari trip lain
          </Link>
        </div>
      </div>
    </section>
  );
}
