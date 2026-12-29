"use client";

import { useState } from "react";
import {
  Booking,
  INITIAL_BOOKINGS,
  SERVICES,
  formatInr,
} from "@/lib/mock-data";

export function AdminPreview() {
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [notice, setNotice] = useState("");

  const confirmedCount = bookings.filter(
    (b) => b.status === "Confirmed"
  ).length;
  const pendingCount = bookings.filter(
    (b) => b.status === "Pending Payment"
  ).length;
  const activeRevenue = bookings
    .filter((b) => b.status === "Confirmed")
    .reduce((sum, b) => sum + b.priceInr, 0);

  function markConfirmed(id: string) {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "Confirmed" } : b))
    );
    setNotice(`Marked ${id} as Confirmed (preview state only).`);
  }

  function refundBooking(id: string) {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "Cancelled" } : b))
    );
    setNotice(`Simulated refund / cancellation for ${id} (real Razorpay refunds come in Phase 6).`);
  }

  return (
    <div className="space-y-14">
      {/* Hairline KPI Strip */}
      <div className="grid grid-cols-2 border-y border-hairline sm:grid-cols-4">
        {[
          ["Confirmed", String(confirmedCount)],
          ["Pending Payment", String(pendingCount)],
          ["Confirmed Value", formatInr(activeRevenue)],
          ["Services Listed", String(SERVICES.length)],
        ].map(([label, value], index) => (
          <div
            key={label}
            className={`p-5 ${
              index > 0 ? "border-l border-hairline" : ""
            } ${index >= 2 ? "border-t border-hairline sm:border-t-0" : ""}`}
          >
            <p className="mono-label text-accent">{label}</p>
            <p className="serif-heading mt-2 text-3xl font-normal tabular-nums text-ink">
              {value}
            </p>
          </div>
        ))}
      </div>

      {notice && (
        <div
          role="status"
          className="border border-hairline bg-ground-secondary/60 px-4 py-3"
        >
          <p className="mono-copy text-ink">{notice}</p>
        </div>
      )}

      {/* Bookings Ledger Table */}
      <section>
        <div className="flex items-baseline justify-between border-b border-hairline pb-3">
          <h2 className="serif-heading text-2xl font-normal text-ink">
            Recent Reservations
          </h2>
          <span className="mono-label text-muted">Mock Data · Unprotected</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-hairline">
                <th className="mono-label py-3 pr-4 text-muted">Ref</th>
                <th className="mono-label py-3 pr-4 text-muted">Guest</th>
                <th className="mono-label py-3 pr-4 text-muted">Service</th>
                <th className="mono-label py-3 pr-4 text-muted">When</th>
                <th className="mono-label py-3 pr-4 text-muted">Status</th>
                <th className="mono-label py-3 pr-4 text-right text-muted">
                  Tariff
                </th>
                <th className="mono-label py-3 text-right text-muted">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className="border-b border-hairline">
                  <td className="mono-label py-4 pr-4 tabular-nums text-accent">
                    {booking.id}
                  </td>
                  <td className="mono-copy py-4 pr-4 text-ink">
                    {booking.customerName}
                  </td>
                  <td className="mono-copy py-4 pr-4 text-ink-secondary">
                    {booking.serviceName}
                  </td>
                  <td className="mono-copy py-4 pr-4 tabular-nums text-ink-secondary">
                    {booking.date} · {booking.time}
                  </td>
                  <td className="mono-label py-4 pr-4 text-ink">
                    {booking.status}
                  </td>
                  <td className="mono-copy py-4 pr-4 text-right font-bold tabular-nums text-ink">
                    {formatInr(booking.priceInr)}
                  </td>
                  <td className="py-4 text-right">
                    {booking.status === "Pending Payment" && (
                      <button
                        type="button"
                        onClick={() => markConfirmed(booking.id)}
                        className="mono-label border border-ink px-3 py-1.5 text-ink hover:bg-ink hover:text-ground"
                      >
                        Confirm
                      </button>
                    )}
                    {booking.status === "Confirmed" && (
                      <button
                        type="button"
                        onClick={() => refundBooking(booking.id)}
                        className="mono-label border border-hairline px-3 py-1.5 text-ink-secondary hover:border-ink hover:text-ink"
                      >
                        Refund
                      </button>
                    )}
                    {booking.status === "Cancelled" && (
                      <span className="mono-label text-muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Services Tariff Overview */}
      <section>
        <div className="border-b border-hairline pb-3">
          <h2 className="serif-heading text-2xl font-normal text-ink">
            Published Services
          </h2>
        </div>

        <div className="border-b border-hairline">
          {SERVICES.map((service) => (
            <div
              key={service.id}
              className="grid gap-2 border-t border-hairline py-3.5 sm:grid-cols-[140px_1fr_auto] sm:items-baseline"
            >
              <span className="mono-label text-accent">
                {service.code} · {service.category}
              </span>
              <span className="mono-copy text-ink">{service.name}</span>
              <span className="mono-copy tabular-nums text-ink-secondary sm:text-right">
                {service.durationMinutes} MIN · {formatInr(service.priceInr)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
