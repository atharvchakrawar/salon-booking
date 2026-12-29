"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AVAILABLE_DATES,
  Booking,
  INITIAL_BOOKINGS,
  TIME_SLOTS,
  formatInr,
} from "@/lib/mock-data";

export function BookingsManager() {
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState(AVAILABLE_DATES[0].value);
  const [newTime, setNewTime] = useState("");
  const [notice, setNotice] = useState("");

  function startReschedule(booking: Booking) {
    setEditingId(booking.id);
    setNewDate(booking.date);
    setNewTime(booking.time);
    setNotice("");
  }

  function saveReschedule(bookingId: string) {
    if (!newTime) return;
    setBookings((prev) =>
      prev.map((item) =>
        item.id === bookingId
          ? { ...item, date: newDate, time: newTime }
          : item
      )
    );
    setEditingId(null);
    setNotice(`Booking ${bookingId} rescheduled (mock state only — resets on refresh).`);
  }

  function cancelBooking(bookingId: string) {
    setBookings((prev) =>
      prev.map((item) =>
        item.id === bookingId ? { ...item, status: "Cancelled" } : item
      )
    );
    if (editingId === bookingId) setEditingId(null);
    setNotice(`Booking ${bookingId} marked as Cancelled (mock state only).`);
  }

  function clearAllForEmptyState() {
    setBookings([]);
    setNotice("Cleared local preview list so you can inspect the empty state.");
  }

  function restoreDemoBookings() {
    setBookings(INITIAL_BOOKINGS);
    setNotice("Restored sample bookings.");
  }

  if (bookings.length === 0) {
    return (
      <div className="border border-hairline bg-ground-secondary/40 p-10 text-center">
        <p className="mono-label text-accent">Empty Ledger</p>
        <h2 className="serif-heading mt-3 text-3xl font-normal text-ink">
          No appointments recorded yet.
        </h2>
        <p className="mono-copy mx-auto mt-3 max-w-md text-ink-secondary">
          Once you reserve a chair, it will appear here for rescheduling or
          cancellation.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/book"
            className="mono-label border border-ink bg-ink px-6 py-3 text-ground hover:bg-transparent hover:text-ink"
          >
            Reserve a Chair
          </Link>
          <button
            type="button"
            onClick={restoreDemoBookings}
            className="mono-label border border-hairline px-6 py-3 text-ink hover:border-ink"
          >
            Restore Sample Data
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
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
          const isCancelled = booking.status === "Cancelled";
          const slotsForDate = TIME_SLOTS.filter(
            (slot) => slot.date === newDate && slot.isAvailable
          );

          return (
            <article
              key={booking.id}
              className="border-b border-hairline py-6"
            >
              <div className="grid gap-4 lg:grid-cols-[150px_1fr_auto] lg:items-baseline">
                <div>
                  <p className="mono-label tabular-nums text-accent">
                    {booking.id}
                  </p>
                  <p
                    className={`mono-label mt-1 ${
                      isCancelled ? "text-muted line-through" : "text-ink"
                    }`}
                  >
                    {booking.status}
                  </p>
                </div>

                <div>
                  <h2 className="serif-heading text-2xl font-normal text-ink">
                    {booking.serviceName}
                  </h2>
                  <p className="mono-copy mt-1 tabular-nums text-ink-secondary">
                    {booking.date} · {booking.time} · {formatInr(booking.priceInr)}
                  </p>
                  <p className="mono-label mt-1 text-muted">
                    {booking.customerName} · {booking.customerEmail}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 lg:justify-end">
                  {!isCancelled && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          isEditing
                            ? setEditingId(null)
                            : startReschedule(booking)
                        }
                        className="mono-label border border-hairline px-4 py-2 text-ink hover:border-ink"
                      >
                        {isEditing ? "Close" : "Reschedule"}
                      </button>
                      <button
                        type="button"
                        onClick={() => cancelBooking(booking.id)}
                        className="mono-label border border-hairline px-4 py-2 text-ink-secondary hover:border-ink hover:text-ink"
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
                        setNewTime("");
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
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="mono-copy mt-2 w-full border border-hairline bg-ground px-3 py-2 text-ink"
                    >
                      <option value="">Choose slot</option>
                      {slotsForDate.map((slot) => (
                        <option key={slot.id} value={slot.time}>
                          {slot.time}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      disabled={!newTime}
                      onClick={() => saveReschedule(booking.id)}
                      className="mono-label w-full border border-ink bg-ink px-4 py-2.5 text-ground hover:bg-transparent hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Save New Slot
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="mono-copy text-muted">
          Mock preview: changes stay in browser memory only.
        </p>
        <button
          type="button"
          onClick={clearAllForEmptyState}
          className="mono-label border-b border-hairline pb-0.5 text-muted hover:border-ink hover:text-ink"
        >
          Preview empty state
        </button>
      </div>
    </div>
  );
}
