/**
 * Domain: Trip & TripSchedule
 *
 * OOP core of Nusantara Open Trip. A Trip owns its schedules; a schedule
 * owns its quota. State changes go through methods so invariants
 * (booked <= quota, pax within limits) cannot be broken from outside.
 */

export interface TripScheduleInput {
  /** ISO date, e.g. "2026-12-19" */
  date: string;
  /** Total seats offered on this departure. */
  quota: number;
  /** Seats already taken (from stored bookings). */
  booked?: number;
}

export class TripSchedule {
  readonly date: string;
  readonly quota: number;
  private _booked: number;

  constructor(input: TripScheduleInput) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
      throw new Error(`Invalid schedule date: ${input.date}`);
    }
    if (input.quota <= 0) throw new Error("Quota must be greater than 0");
    this.date = input.date;
    this.quota = input.quota;
    this._booked = input.booked ?? 0;
  }

  get booked(): number {
    return this._booked;
  }

  /** Seats still available on this departure. */
  remainingSeats(): number {
    return Math.max(0, this.quota - this._booked);
  }

  isFull(): boolean {
    return this.remainingSeats() === 0;
  }

  canBook(pax: number): boolean {
    return Number.isInteger(pax) && pax >= 1 && pax <= this.remainingSeats();
  }

  /** Reserve seats. Throws when the request would exceed the quota. */
  reserve(pax: number): void {
    if (!this.canBook(pax)) {
      throw new Error(
        `Cannot book ${pax} seat(s) on ${this.date}: only ${this.remainingSeats()} left.`,
      );
    }
    this._booked += pax;
  }

  toJSON(): TripScheduleInput {
    return { date: this.date, quota: this.quota, booked: this._booked };
  }
}

export interface TripInput {
  slug: string;
  name: string;
  island: string;
  province: string;
  days: number;
  nights: number;
  /** Price per person in IDR. */
  basePrice: number;
  meetingPoint: string;
  shortDescription: string;
  description: string;
  highlights: string[];
  itinerary: string[];
  imageSeed: string;
  schedules: TripScheduleInput[];
}

export class Trip {
  readonly slug: string;
  readonly name: string;
  readonly island: string;
  readonly province: string;
  readonly days: number;
  readonly nights: number;
  readonly basePrice: number;
  readonly meetingPoint: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly highlights: string[];
  readonly itinerary: string[];
  readonly imageSeed: string;
  readonly schedules: TripSchedule[];

  constructor(input: TripInput) {
    this.slug = input.slug;
    this.name = input.name;
    this.island = input.island;
    this.province = input.province;
    this.days = input.days;
    this.nights = input.nights;
    this.basePrice = input.basePrice;
    this.meetingPoint = input.meetingPoint;
    this.shortDescription = input.shortDescription;
    this.description = input.description;
    this.highlights = [...input.highlights];
    this.itinerary = [...input.itinerary];
    this.imageSeed = input.imageSeed;
    this.schedules = input.schedules.map((s) => new TripSchedule(s));
  }

  /** "3D2N" style label. */
  get durationLabel(): string {
    return `${this.days}D${this.nights}N`;
  }

  scheduleOn(date: string): TripSchedule | undefined {
    return this.schedules.find((s) => s.date === date);
  }

  /** Departures that still have seats, earliest first. */
  availableSchedules(): TripSchedule[] {
    return this.schedules
      .filter((s) => !s.isFull())
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  hasAvailability(): boolean {
    return this.availableSchedules().length > 0;
  }

  toJSON(): TripInput {
    return {
      slug: this.slug,
      name: this.name,
      island: this.island,
      province: this.province,
      days: this.days,
      nights: this.nights,
      basePrice: this.basePrice,
      meetingPoint: this.meetingPoint,
      shortDescription: this.shortDescription,
      description: this.description,
      highlights: [...this.highlights],
      itinerary: [...this.itinerary],
      imageSeed: this.imageSeed,
      schedules: this.schedules.map((s) => s.toJSON()),
    };
  }
}
