"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { TripInput } from "@/lib/domain/trip";
import { PriceCalculator } from "@/lib/domain/pricing";
import { formatDate, formatIDR } from "@/lib/format";

/**
 * Booking form (client component). The price breakdown is computed with the
 * same PriceCalculator class the API uses, so the number the user sees is
 * the number the server charges. Submits with fetch() to POST /api/bookings
 * and navigates to the success page with the booking code.
 */
export default function BookingForm({ trip }: { trip: TripInput }) {
  const router = useRouter();
  const available = trip.schedules.filter((s) => (s.booked ?? 0) < s.quota);
  const [date, setDate] = useState(available[0]?.date ?? "");
  const [pax, setPax] = useState(2);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selected = trip.schedules.find((s) => s.date === date);
  const breakdown = useMemo(() => {
    try {
      return new PriceCalculator(trip.basePrice).breakdown(pax);
    } catch {
      return null;
    }
  }, [trip.basePrice, pax]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 3) nextErrors.name = "Nama minimal 3 karakter.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim()) && !/^\+?[0-9\s-]{9,15}$/.test(contact.trim())) {
      nextErrors.contact = "Isi email atau nomor HP yang valid.";
    }
    if (!date) nextErrors.date = "Pilih tanggal keberangkatan.";
    if (!Number.isInteger(pax) || pax < 1 || pax > 10) {
      nextErrors.pax = "Jumlah peserta harus 1–10 orang.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setServerError("");
    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, contact, tripSlug: trip.slug, date, pax }),
    });
    const data = (await response.json()) as {
      booking?: { code: string };
      error?: string;
    };
    setSubmitting(false);
    if (!response.ok || !data.booking) {
      setServerError(data.error ?? "Booking gagal. Coba lagi.");
      return;
    }
    router.push(`/booking/success?code=${data.booking.code}`);
  }

  if (available.length === 0) {
    return (
      <p>
        Semua jadwal trip ini sudah penuh. Silakan pilih trip lain dari{" "}
        <Link href="/trips">daftar trip</Link>.
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate aria-label="Form booking">
      {serverError && (
        <p className="form-error" role="alert">
          {serverError}
        </p>
      )}

      <div className="field">
        <label htmlFor="booking-date">Tanggal keberangkatan</label>
        <select
          id="booking-date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-invalid={Boolean(errors.date)}
          aria-describedby={errors.date ? "date-error" : undefined}
        >
          {available.map((s) => (
            <option key={s.date} value={s.date}>
              {formatDate(s.date)} — sisa {s.quota - (s.booked ?? 0)} kursi
            </option>
          ))}
        </select>
        {errors.date && (
          <p className="field-error" id="date-error">
            {errors.date}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="booking-pax">Jumlah peserta (1–10 orang)</label>
        <input
          id="booking-pax"
          type="number"
          min={1}
          max={selected ? Math.min(10, selected.quota - (selected.booked ?? 0)) : 10}
          value={pax}
          onChange={(e) => setPax(Number(e.target.value))}
          aria-invalid={Boolean(errors.pax)}
          aria-describedby="pax-hint"
        />
        <p className="field-hint" id="pax-hint">
          Grup 4 orang atau lebih dapat diskon 5%.
        </p>
        {errors.pax && <p className="field-error">{errors.pax}</p>}
      </div>

      <div className="field">
        <label htmlFor="booking-name">Nama lengkap</label>
        <input
          id="booking-name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={Boolean(errors.name)}
        />
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>

      <div className="field">
        <label htmlFor="booking-contact">Email atau nomor HP</label>
        <input
          id="booking-contact"
          type="text"
          autoComplete="email"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          aria-invalid={Boolean(errors.contact)}
          aria-describedby="contact-hint"
        />
        <p className="field-hint" id="contact-hint">
          Dipakai untuk mengirim kode booking. Tidak dibagikan ke pihak lain.
        </p>
        {errors.contact && <p className="field-error">{errors.contact}</p>}
      </div>

      {breakdown && (
        <div
          className="card"
          style={{ padding: "1rem 1.25rem", marginBottom: "1rem" }}
          aria-label="Rincian harga"
        >
          <h3 style={{ marginBottom: "0.5rem" }}>Rincian harga</h3>
          <dl style={{ margin: 0, display: "grid", gap: "0.25rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <dt>
                {formatIDR(breakdown.unitPrice)} × {breakdown.pax} orang
              </dt>
              <dd style={{ margin: 0 }}>{formatIDR(breakdown.subtotal)}</dd>
            </div>
            {breakdown.discount > 0 && (
              <div
                style={{ display: "flex", justifyContent: "space-between" }}
              >
                <dt>Diskon grup 5%</dt>
                <dd style={{ margin: 0 }}>
                  −{formatIDR(breakdown.discount)}
                </dd>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <dt>Biaya layanan 5%</dt>
              <dd style={{ margin: 0 }}>{formatIDR(breakdown.serviceFee)}</dd>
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
              <dd style={{ margin: 0 }}>{formatIDR(breakdown.total)}</dd>
            </div>
          </dl>
        </div>
      )}

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? "Memproses…" : "Booking sekarang"}
      </button>
      <p className="field-hint" style={{ marginTop: "0.75rem" }}>
        Ini demo portofolio: tidak ada pembayaran sungguhan dan tidak ada
        penagihan kartu.
      </p>
    </form>
  );
}
