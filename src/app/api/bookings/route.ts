import { NextResponse, type NextRequest } from "next/server";
import { loadTrips } from "@/lib/data/trips";
import { BookingService, BookingError } from "@/lib/domain/booking";

/**
 * GET /api/bookings — list bookings, newest first.
 *   ?code=NOT-XXXX — return a single booking instead (404 when unknown).
 * POST /api/bookings — create a booking.
 *   Body: { name, contact, tripSlug, date, pax }
 *   201 + booking on success; 400 validation, 404 unknown trip/date,
 *   409 quota full. The handler is intentionally thin: all rules live in
 *   BookingService / Booking, so the API and the UI can never drift apart.
 */
export async function GET(request: NextRequest) {
  const service = new BookingService();
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const booking = await service.findByCode(code);
    if (!booking) {
      return NextResponse.json(
        { error: "Booking tidak ditemukan." },
        { status: 404 },
      );
    }
    return NextResponse.json({ booking: booking.toJSON() });
  }
  const bookings = await service.list();
  return NextResponse.json({
    count: bookings.length,
    bookings: bookings.map((b) => b.toJSON()),
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body harus JSON." }, { status: 400 });
  }
  const input = body as {
    name?: string;
    contact?: string;
    tripSlug?: string;
    date?: string;
    pax?: number;
  };
  try {
    const trips = await loadTrips();
    const booking = await new BookingService().create(
      {
        name: input.name ?? "",
        contact: input.contact ?? "",
        tripSlug: input.tripSlug ?? "",
        date: input.date ?? "",
        pax: Number(input.pax),
      },
      trips,
    );
    return NextResponse.json({ booking: booking.toJSON() }, { status: 201 });
  } catch (error) {
    if (error instanceof BookingError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Terjadi kesalahan di server." },
      { status: 500 },
    );
  }
}
