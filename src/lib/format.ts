import { PriceCalculator } from "@/lib/domain/pricing";

/** Format an ISO date (2026-12-19) as Indonesian long date. */
export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00+07:00`).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatIDR(amount: number): string {
  return PriceCalculator.formatIDR(amount);
}

/** Picsum seed image for a trip (real photos, stable per seed). */
export function tripImage(seed: string, width = 1200, height = 800): string {
  return `https://picsum.photos/seed/nusantara-${seed}/${width}/${height}`;
}
