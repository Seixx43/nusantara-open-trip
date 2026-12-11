import { notFound } from "next/navigation";
import Image from "next/image";
import { getTripCatalogue, loadTrips } from "@/lib/data/trips";
import { formatDate, formatIDR, tripImage } from "@/lib/format";
import BookingForm from "@/components/BookingForm";
import { PinIcon, CalendarIcon, UsersIcon, CheckIcon } from "@/components/icons";

/**
 * /trips/[slug] — SSG via generateStaticParams.
 * Every known slug is prerendered at build time. Unknown slugs 404 through
 * notFound(). Availability is read fresh per request in the server
 * component (loadTrips applies stored bookings to the quotas).
 */
export async function generateStaticParams() {
  return getTripCatalogue().map((trip) => ({ slug: trip.slug }));
}

export default async function TripDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const trips = await loadTrips();
  const trip = trips.find((t) => t.slug === slug);
  if (!trip) notFound();
  const tripJson = trip.toJSON();

  return (
    <article>
      <div style={{ background: "var(--card)", borderBottom: "1px solid var(--line)" }}>
        <div
          className="section"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(18rem, 1fr))",
            gap: "2rem",
            alignItems: "start",
            paddingTop: "2.5rem",
            paddingBottom: "2.5rem",
          }}
        >
          <div>
            <p style={{ marginBottom: "0.75rem" }}>
              <span className="badge">{trip.island}</span>{" "}
              <span className="badge">{trip.province}</span>{" "}
              <span className="badge">{trip.durationLabel}</span>
            </p>
            <h1>{trip.name}</h1>
            <p className="lede">{trip.description}</p>
            <p style={{ display: "flex", gap: "0.375rem", alignItems: "center" }}>
              <PinIcon size={18} /> Meeting point: {trip.meetingPoint}
            </p>
            <p style={{ fontSize: "1.5rem", margin: "1rem 0 0" }}>
              <strong>{formatIDR(trip.basePrice)}</strong>
              <span style={{ color: "var(--muted)", fontSize: "1rem" }}>
                {" "}
                /orang
              </span>
            </p>
          </div>
          <figure style={{ margin: 0 }} className="card">
            <Image
              src={tripImage(trip.imageSeed, 1000, 700)}
              alt={`Pemandangan di ${trip.name}`}
              width={1000}
              height={700}
            />
            <figcaption className="sample-note" style={{ margin: "0.75rem 1rem" }}>
              Sample data — replace before launch: foto di atas adalah gambar
              contoh, bukan foto trip yang sebenarnya.
            </figcaption>
          </figure>
        </div>
      </div>

      <div
        className="section"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(18rem, 1fr))",
          gap: "2.5rem",
          alignItems: "start",
        }}
      >
        <div>
          <h2>Yang kamu dapatkan</h2>
          <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: "0.5rem" }}>
            {trip.highlights.map((h) => (
              <li key={h} style={{ display: "flex", gap: "0.5rem" }}>
                <span style={{ color: "var(--brand)" }}>
                  <CheckIcon size={18} />
                </span>
                {h}
              </li>
            ))}
          </ul>

          <h2 style={{ marginTop: "2rem" }}>Itinerary</h2>
          <ol style={{ paddingLeft: "1.25rem", display: "grid", gap: "0.5rem" }}>
            {trip.itinerary.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          <h2 style={{ marginTop: "2rem" }}>Jadwal keberangkatan</h2>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              background: "var(--card)",
              border: "1px solid var(--line)",
              borderRadius: "0.75rem",
              overflow: "hidden",
            }}
          >
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
                <th style={{ padding: "0.75rem 1rem" }}>Tanggal</th>
                <th style={{ padding: "0.75rem 1rem" }}>Kuota</th>
                <th style={{ padding: "0.75rem 1rem" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {trip.schedules.map((s) => (
                <tr key={s.date} style={{ borderBottom: "1px solid var(--line)" }}>
                  <td style={{ padding: "0.75rem 1rem" }}>
                    <span style={{ display: "flex", gap: "0.375rem", alignItems: "center" }}>
                      <CalendarIcon size={16} /> {formatDate(s.date)}
                    </span>
                  </td>
                  <td style={{ padding: "0.75rem 1rem" }}>
                    <span style={{ display: "flex", gap: "0.375rem", alignItems: "center" }}>
                      <UsersIcon size={16} /> {s.remainingSeats()} / {s.quota} kursi
                    </span>
                  </td>
                  <td style={{ padding: "0.75rem 1rem" }}>
                    {s.isFull() ? (
                      <span className="badge">Penuh</span>
                    ) : (
                      <span className="badge badge-ok">Tersedia</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card" style={{ padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1.25rem" }}>Booking trip ini</h2>
          <BookingForm trip={tripJson} />
        </div>
      </div>
    </article>
  );
}
