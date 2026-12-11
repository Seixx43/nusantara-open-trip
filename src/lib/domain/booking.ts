/**
 * Domain: Booking + BookingService
 *
 * A Booking is created only through Booking.create(), which validates the
 * input before an instance can exist. BookingService owns the whole booking
 * use-case: look up the trip, check the schedule quota, reserve seats and
 * persist the booking. Persistence is a JSON file on the server (file-based
 * storage for the project scope — see README "Data & persistence"); the
 * service hides that detail behind list()/findByCode()/create().
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { Trip } from "./trip";
import { PriceCalculator } from "./pricing";

export interface BookingInput {
  name: string;
  contact: string;
  tripSlug: string;
  date: string;
  pax: number;
}

export interface BookingRecord extends BookingInput {
  code: string;
  total: number;
  createdAt: string;
}

/** Error carrying an HTTP status, so API routes can map it directly. */
export class BookingError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "BookingError";
  }
}

export class Booking {
  readonly code: string;
  readonly name: string;
  readonly contact: string;
  readonly tripSlug: string;
  readonly date: string;
  readonly pax: number;
  readonly total: number;
  readonly createdAt: string;

  private constructor(record: BookingRecord) {
    this.code = record.code;
    this.name = record.name;
    this.contact = record.contact;
    this.tripSlug = record.tripSlug;
    this.date = record.date;
    this.pax = record.pax;
    this.total = record.total;
    this.createdAt = record.createdAt;
  }

  /** Validate raw input and build a Booking. Throws BookingError (400). */
  static create(input: BookingInput, total: number): Booking {
    const errors = Booking.validate(input);
    if (errors.length > 0) {
      throw new BookingError(errors.join(" "), 400);
    }
    return new Booking({
      ...input,
      name: input.name.trim(),
      contact: input.contact.trim(),
      code: Booking.generateCode(),
      total,
      createdAt: new Date().toISOString(),
    });
  }

  /** All field-level rules in one place, so the API and UI share them. */
  static validate(input: BookingInput): string[] {
    const errors: string[] = [];
    if (!input.name || input.name.trim().length < 3) {
      errors.push("Nama minimal 3 karakter.");
    }
    const contact = (input.contact ?? "").trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const isPhone = /^\+?[0-9\s-]{9,15}$/.test(contact);
    if (!isEmail && !isPhone) {
      errors.push("Kontak harus berupa email atau nomor HP yang valid.");
    }
    if (!input.tripSlug) errors.push("Trip wajib dipilih.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? "")) {
      errors.push("Tanggal keberangkatan tidak valid.");
    }
    if (!Number.isInteger(input.pax) || input.pax < 1 || input.pax > 10) {
      errors.push("Jumlah peserta harus 1–10 orang.");
    }
    return errors;
  }

  private static generateCode(): string {
    const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
    return `NOT-${suffix}`;
  }

  static fromRecord(record: BookingRecord): Booking {
    return new Booking(record);
  }

  toJSON(): BookingRecord {
    return {
      code: this.code,
      name: this.name,
      contact: this.contact,
      tripSlug: this.tripSlug,
      date: this.date,
      pax: this.pax,
      total: this.total,
      createdAt: this.createdAt,
    };
  }
}

export class BookingService {
  private readonly storePath: string;

  constructor(storePath?: string) {
    this.storePath =
      storePath ?? path.join(process.cwd(), "data", "bookings.json");
  }

  async list(): Promise<Booking[]> {
    const records = await this.readAll();
    return records
      .map((r) => Booking.fromRecord(r))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async findByCode(code: string): Promise<Booking | undefined> {
    const records = await this.readAll();
    const found = records.find((r) => r.code === code);
    return found ? Booking.fromRecord(found) : undefined;
  }

  /**
   * The booking use-case: validate → find trip & schedule → check quota →
   * reserve → price → persist. Throws BookingError with 400 / 404 / 409.
   */
  async create(input: BookingInput, trips: Trip[]): Promise<Booking> {
    const trip = trips.find((t) => t.slug === input.tripSlug);
    if (!trip) throw new BookingError("Trip tidak ditemukan.", 404);

    const schedule = trip.scheduleOn(input.date);
    if (!schedule) {
      throw new BookingError("Tanggal keberangkatan tidak tersedia.", 404);
    }
    if (!schedule.canBook(input.pax)) {
      throw new BookingError(
        `Kuota tanggal ${input.date} tidak mencukupi (sisa ${schedule.remainingSeats()} kursi).`,
        409,
      );
    }

    const total = new PriceCalculator(trip.basePrice).totalFor(input.pax);
    const booking = Booking.create(input, total);

    // Reserve first, then persist — the schedule is the source of quota truth.
    schedule.reserve(input.pax);
    const records = await this.readAll();
    records.push(booking.toJSON());
    await this.writeAll(records);
    return booking;
  }

  private async readAll(): Promise<BookingRecord[]> {
    try {
      const raw = await fs.readFile(this.storePath, "utf-8");
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as BookingRecord[]) : [];
    } catch {
      return [];
    }
  }

  private async writeAll(records: BookingRecord[]): Promise<void> {
    await fs.mkdir(path.dirname(this.storePath), { recursive: true });
    await fs.writeFile(
      this.storePath,
      JSON.stringify(records, null, 2),
      "utf-8",
    );
  }
}
