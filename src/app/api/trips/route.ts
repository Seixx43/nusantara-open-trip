import { NextResponse, type NextRequest } from "next/server";
import { loadTrips } from "@/lib/data/trips";

/**
 * GET /api/trips
 * REST list endpoint. Optional query filters:
 *   ?island=Jawa   — exact island match (case-insensitive)
 *   ?maxPrice=1000000 — base price per person at or below this amount
 *   ?q=bromo       — substring match on name / province
 */
export async function GET(request: NextRequest) {
  const trips = await loadTrips();
  const params = request.nextUrl.searchParams;
  const island = params.get("island")?.toLowerCase();
  const q = params.get("q")?.toLowerCase();
  const maxPrice = params.get("maxPrice");

  let result = trips;
  if (island) {
    result = result.filter((t) => t.island.toLowerCase() === island);
  }
  if (q) {
    result = result.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.province.toLowerCase().includes(q),
    );
  }
  if (maxPrice !== null) {
    const max = Number(maxPrice);
    if (Number.isNaN(max)) {
      return NextResponse.json(
        { error: "maxPrice harus berupa angka." },
        { status: 400 },
      );
    }
    result = result.filter((t) => t.basePrice <= max);
  }

  return NextResponse.json({
    count: result.length,
    trips: result.map((t) => t.toJSON()),
  });
}
