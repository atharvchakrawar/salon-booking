"use client";

import { useEffect, useState } from "react";
import { ServiceItem } from "@/components/ServiceCard";
import { formatInr } from "@/lib/mock-data";

interface AdminBooking {
  id: string;
  reference: string;
  priceInr: number;
  status: "PENDING_PAYMENT" | "CONFIRMED" | "CANCELLED";
  service: { name: string };
  slot: { dateKey: string; label: string };
  user: { name: string };
}

const STATUS_LABELS: Record<AdminBooking["status"], string> = {
  PENDING_PAYMENT: "Pending Payment",
  CONFIRMED: "Confirmed",
  CANCELLED: "Cancelled",
};

export function AdminPreview() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadAll() {
      setIsLoading(true);
      setError("");
      try {
        const [bookingsRes, servicesRes] = await Promise.all([
          fetch("/api/bookings"),
          fetch("/api/services"),
        ]);
        const bookingsData = await bookingsRes.json();
        const servicesData = await servicesRes.json();

        if (!bookingsRes.ok) {
          throw new Error(bookingsData.error ?? "Failed to load bookings.");
        }
        if (!servicesRes.ok) {
          throw new Error(servicesData.error ?? "Failed to load services.");
        }

        if (!cancelled) {
          setBookings(bookingsData.bookings ?? []);
          setServices(servicesData.services ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load admin data."
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    loadAll();
    return () => {
      cancelled = true;
    };
  }, []);

  const confirmedCount = bookings.filter(
    (b) => b.status === "CONFIRMED"
  ).length;
  const pendingCount = bookings.filter(
    (b) => b.status === "PENDING_PAYMENT"
  ).length;
  const activeRevenue = bookings
    .filter((b) => b.status === "CONFIRMED")
    .reduce((sum, b) => sum + b.priceInr, 0);

  async function updateStatus(
    booking: AdminBooking,
    nextStatus: "CONFIRMED" | "CANCELLED"
  ) {
    setBusyId(booking.id);
    setError("");
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to update booking.");
        return;
      }
      setBookings((prev) =>
        prev.map((b) => (b.id === booking.id ? data.booking : b))
      );
      setNotice(
        `${booking.reference} updated to ${STATUS_LABELS[nextStatus]} in Neon.`
      );
    } catch {
      setError("Network error while updating booking.");
    } finally {
      setBusyId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="border border-hairline p-8">
        <p className="mono-copy text-muted">
          Loading ledger & tariffs from Neon PostgreSQL...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-14">
      {/* Hairline KPI Strip */}
      <div className="grid grid-cols-2 border-y border-hairline sm:grid-cols-4">
        {[
          ["Confirmed", String(confirmedCount)],
          ["Pending Payment", String(pendingCount)],
          ["Confirmed Value", formatInr(activeRevenue)],
          ["Services Listed", String(services.length)],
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

      {error && (
        <div role="alert" className="border border-ink bg-ground-secondary px-4 py-3">
          <p className="mono-label text-accent">Error</p>
          <p className="mono-copy mt-1 text-ink">{error}</p>
        </div>
      )}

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
          <span className="mono-label text-muted">
            Live Neon DB · Role lock in Phase 4
          </span>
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
              {bookings.map((booking) => {
                const isBusy = busyId === booking.id;
                return (
                  <tr key={booking.id} className="border-b border-hairline">
                    <td className="mono-label py-4 pr-4 tabular-nums text-accent">
                      {booking.reference}
                    </td>
                    <td className="mono-copy py-4 pr-4 text-ink">
                      {booking.user.name}
                    </td>
                    <td className="mono-copy py-4 pr-4 text-ink-secondary">
                      {booking.service.name}
                    </td>
                    <td className="mono-copy py-4 pr-4 tabular-nums text-ink-secondary">
                      {booking.slot.dateKey} · {booking.slot.label}
                    </td>
                    <td className="mono-label py-4 pr-4 text-ink">
                      {STATUS_LABELS[booking.status]}
                    </td>
                    <td className="mono-copy py-4 pr-4 text-right font-bold tabular-nums text-ink">
                      {formatInr(booking.priceInr)}
                    </td>
                    <td className="py-4 text-right">
                      {booking.status === "PENDING_PAYMENT" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => updateStatus(booking, "CONFIRMED")}
                          className="mono-label border border-ink px-3 py-1.5 text-ink hover:bg-ink hover:text-ground disabled:opacity-50"
                        >
                          Confirm
                        </button>
                      )}
                      {booking.status === "CONFIRMED" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => updateStatus(booking, "CANCELLED")}
                          className="mono-label border border-hairline px-3 py-1.5 text-ink-secondary hover:border-ink hover:text-ink disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      )}
                      {booking.status === "CANCELLED" && (
                        <span className="mono-label text-muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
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
          {services.map((service) => (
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
