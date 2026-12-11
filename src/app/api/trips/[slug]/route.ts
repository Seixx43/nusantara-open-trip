import { NextResponse } from "next/server";
import { loadTrips } from "@/lib/data/trips";

/** GET /api/trips/[slug] — 404 when the slug is unknown. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const trips = await loadTrips();
  const trip = trips.find((t) => t.slug === slug);
  if (!trip) {
    return NextResponse.json({ error: "Trip tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ trip: trip.toJSON() });
}
