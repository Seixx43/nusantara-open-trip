/**
 * Domain: PriceCalculator
 *
 * Single place that knows how a booking is priced, so the API, the booking
 * form and the success page can never disagree about the total.
 *
 * Rules (kept deliberately simple and visible in the UI):
 * - Unit price = trip base price per person.
 * - Group discount: 5% off the subtotal for 4+ travellers.
 * - Service fee: 5% of the discounted subtotal.
 */
export interface PriceBreakdown {
  pax: number;
  unitPrice: number;
  subtotal: number;
  discount: number;
  serviceFee: number;
  total: number;
}

export class PriceCalculator {
  /** Service fee rate applied to the discounted subtotal. */
  static readonly SERVICE_FEE_RATE = 0.05;
  /** Discount rate for groups of this size or larger. */
  static readonly GROUP_DISCOUNT_RATE = 0.05;
  static readonly GROUP_DISCOUNT_MIN_PAX = 4;

  constructor(private readonly basePrice: number) {
    if (basePrice <= 0) throw new Error("Base price must be greater than 0");
  }

  breakdown(pax: number): PriceBreakdown {
    if (!Number.isInteger(pax) || pax < 1 || pax > 10) {
      throw new Error("Pax must be an integer between 1 and 10");
    }
    const subtotal = this.basePrice * pax;
    const discount =
      pax >= PriceCalculator.GROUP_DISCOUNT_MIN_PAX
        ? Math.round(subtotal * PriceCalculator.GROUP_DISCOUNT_RATE)
        : 0;
    const serviceFee = Math.round(
      (subtotal - discount) * PriceCalculator.SERVICE_FEE_RATE,
    );
    return {
      pax,
      unitPrice: this.basePrice,
      subtotal,
      discount,
      serviceFee,
      total: subtotal - discount + serviceFee,
    };
  }

  totalFor(pax: number): number {
    return this.breakdown(pax).total;
  }

  static formatIDR(amount: number): string {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);
  }
}
