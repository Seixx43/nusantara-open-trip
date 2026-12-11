"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { TripInput } from "@/lib/domain/trip";
import { formatDate, formatIDR, tripImage } from "@/lib/format";
import { PinIcon, CalendarIcon, UsersIcon } from "./icons";

/**
 * Client-side explorer for the home page. The trip list itself is rendered
 * by the SSG home page; this component only filters it in the browser, so
 * filtering never costs a server round-trip.
 */
export default function TripExplorer({ trips }: { trips: TripInput[] }) {
  const [island, setIsland] = useState("Semua");
  const [maxPrice, setMaxPrice] = useState("Semua");
  const islands = useMemo(
    () => ["Semua", ...Array.from(new Set(trips.map((t) => t.island)))],
    [trips],
  );

  const filtered = trips.filter((t) => {
    if (island !== "Semua" && t.island !== island) return false;
    if (maxPrice !== "Semua" && t.basePrice > Number(maxPrice)) return false;
    return true;
  });

  return (
    <div>
      <form
        aria-label="Filter trip"
        style={{
          display: "flex",
          gap: "1rem",
          flexWrap: "wrap",
          marginBottom: "1.5rem",
        }}
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="field" style={{ marginBottom: 0, minWidth: "12rem" }}>
          <label htmlFor="filter-island">Pulau</label>
          <select
            id="filter-island"
            value={island}
            onChange={(e) => setIsland(e.target.value)}
          >
            {islands.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </div>
        <div className="field" style={{ marginBottom: 0, minWidth: "12rem" }}>
          <label htmlFor="filter-price">Harga maksimal per orang</label>
          <select
            id="filter-price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          >
            <option value="Semua">Semua harga</option>
            <option value="1000000">s.d. Rp1.000.000</option>
            <option value="2000000">s.d. Rp2.000.000</option>
            <option value="3000000">s.d. Rp3.000.000</option>
          </select>
        </div>
      </form>

      <p aria-live="polite">
        Menampilkan {filtered.length} dari {trips.length} trip.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(20rem, 1fr))",
          gap: "1.25rem",
        }}
      >
        {filtered.map((trip) => {
          const next = trip.schedules.find((s) => (s.booked ?? 0) < s.quota);
          return (
            <article key={trip.slug} className="card">
              <Image
                src={tripImage(trip.imageSeed, 800, 500)}
                alt={`Pemandangan di ${trip.name}`}
                width={800}
                height={500}
                loading="lazy"
              />
              <div style={{ padding: "1.25rem" }}>
                <div
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    flexWrap: "wrap",
                    marginBottom: "0.5rem",
                  }}
                >
                  <span className="badge">{trip.island}</span>
                  <span className="badge">
                    {trip.days}D{trip.nights}N
                  </span>
                </div>
                <h3>
                  <Link
                    href={`/trips/${trip.slug}`}
                    style={{ color: "var(--ink)", textDecoration: "none" }}
                  >
                    {trip.name}
                  </Link>
                </h3>
                <p style={{ color: "var(--muted)" }}>
                  {trip.shortDescription}
                </p>
                <p
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.375rem",
                    fontSize: "0.875rem",
                    color: "var(--muted)",
                    marginBottom: "0.25rem",
                  }}
                >
                  <PinIcon size={16} /> {trip.province}
                </p>
                <p
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.375rem",
                    fontSize: "0.875rem",
                    color: "var(--muted)",
                    marginBottom: "0.25rem",
                  }}
                >
                  <CalendarIcon size={16} />{" "}
                  {next
                    ? `Berangkat ${formatDate(next.date)}`
                    : "Semua jadwal penuh"}
                </p>
                <p
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.375rem",
                    fontSize: "0.875rem",
                    color: "var(--muted)",
                  }}
                >
                  <UsersIcon size={16} /> Kuota {trip.schedules[0]?.quota}{" "}
                  kursi per jadwal
                </p>
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: "1rem",
                    marginTop: "1rem",
                  }}
                >
                  <p style={{ margin: 0 }}>
                    <strong>{formatIDR(trip.basePrice)}</strong>
                    <span style={{ color: "var(--muted)" }}> /orang</span>
                  </p>
                  <Link
                    href={`/trips/${trip.slug}`}
                    className="btn btn-secondary"
                  >
                    Lihat trip
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <p>Tidak ada trip yang cocok dengan filter. Coba longgarkan filternya.</p>
      )}
    </div>
  );
}
