"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AVAILABLE_DATES, formatInr } from "@/lib/mock-data";

interface ApiBooking {
  id: string;
  reference: string;
  priceInr: number;
  status: "PENDING_PAYMENT" | "CONFIRMED" | "CANCELLED";
  service: {
    id: string;
    name: string;
    category: string;
    durationMinutes: number;
  };
  slot: {
    id: string;
    dateKey: string;
    label: string;
  };
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
}

interface SlotOption {
  id: string;
  dateKey: string;
  label: string;
  isAvailable: boolean;
}

const STATUS_LABELS: Record<ApiBooking["status"], string> = {
  PENDING_PAYMENT: "Pending Payment",
  CONFIRMED: "Confirmed",
  CANCELLED: "Cancelled",
};

export function BookingsManager() {
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState(AVAILABLE_DATES[0].value);
  const [availableSlots, setAvailableSlots] = useState<SlotOption[]>([]);
  const [newSlotId, setNewSlotId] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadBookings() {
      try {
        const res = await fetch("/api/bookings");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load bookings.");
        if (!cancelled) {
          setBookings(data.bookings ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load bookings."
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    loadBookings();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load open slots whenever the reschedule panel is open or date changes
  useEffect(() => {
    if (!editingId) return;
    let cancelled = false;
    async function loadSlots() {
      try {
        const res = await fetch(`/api/slots?date=${newDate}`);
        const data = await res.json();
        if (!res.ok) return;
        if (!cancelled) {
          const open = (data.slots ?? []).filter(
            (s: SlotOption) => s.isAvailable
          );
          setAvailableSlots(open);
        }
      } catch {
        // Ignore slot fetch error here; user can pick another date
      }
    }
    loadSlots();
    return () => {
      cancelled = true;
    };
  }, [editingId, newDate]);

  function startReschedule(booking: ApiBooking) {
    setEditingId(booking.id);
    setNewDate(booking.slot.dateKey);
    setNewSlotId("");
    setNotice("");
    setError("");
  }

  async function saveReschedule(bookingId: string) {
    if (!newSlotId) return;
    setSavingId(bookingId);
    setError("");
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotId: newSlotId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not reschedule booking.");
        return;
      }
      setBookings((prev) =>
        prev.map((item) => (item.id === bookingId ? data.booking : item))
      );
      setEditingId(null);
      setNotice(`Booking ${data.booking.reference} rescheduled in Neon.`);
    } catch {
      setError("Network error while rescheduling.");
    } finally {
      setSavingId(null);
    }
  }

  async function cancelBooking(booking: ApiBooking) {
    setSavingId(booking.id);
    setError("");
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not cancel booking.");
        return;
      }
      setBookings((prev) =>
        prev.map((item) => (item.id === booking.id ? data.booking : item))
      );
      if (editingId === booking.id) setEditingId(null);
      setNotice(`Booking ${booking.reference} marked as Cancelled.`);
    } catch {
      setError("Network error while cancelling.");
    } finally {
      setSavingId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="border border-hairline p-8">
        <p className="mono-copy text-muted">
          Loading appointments from Neon PostgreSQL...
        </p>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="border border-hairline bg-ground-secondary/40 p-10 text-center">
        <p className="mono-label text-accent">Empty Ledger</p>
        <h2 className="serif-heading mt-3 text-3xl font-normal text-ink">
          No appointments recorded yet.
        </h2>
        <p className="mono-copy mx-auto mt-3 max-w-md text-ink-secondary">
          Once you reserve a chair, it is saved in PostgreSQL and will appear
          here.
        </p>
        <div className="mt-8 flex justify-center">
          <Link
            href="/book"
            className="mono-label border border-ink bg-ink px-6 py-3 text-ground hover:bg-transparent hover:text-ink"
          >
            Reserve a Chair
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {error && (
        <div
          role="alert"
          className="mb-6 border border-ink bg-ground-secondary px-4 py-3"
        >
          <p className="mono-label text-accent">Error</p>
          <p className="mono-copy mt-1 text-ink">{error}</p>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mb-6 border border-hairline bg-ground-secondary/60 px-4 py-3"
        >
          <p className="mono-copy text-ink">{notice}</p>
        </div>
      )}

      <div className="border-t border-hairline">
        {bookings.map((booking) => {
          const isEditing = editingId === booking.id;
          const isCancelled = booking.status === "CANCELLED";
          const isBusy = savingId === booking.id;

          return (
            <article key={booking.id} className="border-b border-hairline py-6">
              <div className="grid gap-4 lg:grid-cols-[160px_1fr_auto] lg:items-baseline">
                <div>
                  <p className="mono-label tabular-nums text-accent">
                    {booking.reference}
                  </p>
                  <p
                    className={`mono-label mt-1 ${
                      isCancelled ? "text-muted line-through" : "text-ink"
                    }`}
                  >
                    {STATUS_LABELS[booking.status]}
                  </p>
                </div>

                <div>
                  <h2 className="serif-heading text-2xl font-normal text-ink">
                    {booking.service.name}
                  </h2>
                  <p className="mono-copy mt-1 tabular-nums text-ink-secondary">
                    {booking.slot.dateKey} · {booking.slot.label} ·{" "}
                    {formatInr(booking.priceInr)}
                  </p>
                  <p className="mono-label mt-1 text-muted">
                    {booking.user.name} · {booking.user.email}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 lg:justify-end">
                  {!isCancelled && (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          isEditing
                            ? setEditingId(null)
                            : startReschedule(booking)
                        }
                        className="mono-label border border-hairline px-4 py-2 text-ink hover:border-ink disabled:opacity-50"
                      >
                        {isEditing ? "Close" : "Reschedule"}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => cancelBooking(booking)}
                        className="mono-label border border-hairline px-4 py-2 text-ink-secondary hover:border-ink hover:text-ink disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="mt-5 grid gap-4 border border-hairline bg-ground-secondary/40 p-5 sm:grid-cols-3">
                  <div>
                    <label className="mono-label block text-muted">
                      New Date
                    </label>
                    <select
                      value={newDate}
                      onChange={(e) => {
                        setNewDate(e.target.value);
                        setNewSlotId("");
                      }}
                      className="mono-copy mt-2 w-full border border-hairline bg-ground px-3 py-2 text-ink"
                    >
                      {AVAILABLE_DATES.map((d) => (
                        <option key={d.value} value={d.value}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mono-label block text-muted">
                      Open Time
                    </label>
                    <select
                      value={newSlotId}
                      onChange={(e) => setNewSlotId(e.target.value)}
                      className="mono-copy mt-2 w-full border border-hairline bg-ground px-3 py-2 text-ink"
                    >
                      <option value="">Choose open slot</option>
                      {availableSlots.map((slot) => (
                        <option key={slot.id} value={slot.id}>
                          {slot.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      disabled={!newSlotId || isBusy}
                      onClick={() => saveReschedule(booking.id)}
                      className="mono-label w-full border border-ink bg-ink px-4 py-2.5 text-ground hover:bg-transparent hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {isBusy ? "Saving..." : "Save New Slot"}
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
