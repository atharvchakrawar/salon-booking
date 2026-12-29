"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AVAILABLE_DATES,
  SERVICES,
  TIME_SLOTS,
  formatInr,
} from "@/lib/mock-data";

interface BookingFormProps {
  initialServiceId?: string;
}

interface Confirmation {
  reference: string;
  serviceName: string;
  dateLabel: string;
  time: string;
  durationMinutes: number;
  priceInr: number;
  customerName: string;
  customerEmail: string;
}

export function BookingForm({ initialServiceId }: BookingFormProps) {
  const defaultService =
    SERVICES.find((s) => s.id === initialServiceId) ?? SERVICES[0];

  const [serviceId, setServiceId] = useState(defaultService.id);
  const [date, setDate] = useState(AVAILABLE_DATES[0].value);
  const [slotId, setSlotId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  // Learning toggle so you can experience a real-looking error state.
  const [simulateError, setSimulateError] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const selectedService =
    SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];
  const slotsForDate = TIME_SLOTS.filter((slot) => slot.date === date);
  const selectedSlot = slotsForDate.find((slot) => slot.id === slotId);
  const selectedDateLabel =
    AVAILABLE_DATES.find((d) => d.value === date)?.label ?? date;

  function handleDateChange(newDate: string) {
    setDate(newDate);
    setSlotId("");
    setErrorMessage("");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    // Client-side validation (server validation with Zod comes in Phase 3!)
    if (!selectedSlot) {
      setErrorMessage("Please choose an open time slot before continuing.");
      return;
    }
    if (customerName.trim().length < 2) {
      setErrorMessage("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!customerEmail.includes("@") || !customerEmail.includes(".")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (customerPhone.replace(/\D/g, "").length < 10) {
      setErrorMessage("Please enter a valid 10-digit phone number.");
      return;
    }

    setIsSubmitting(true);

    // Fake network delay to demonstrate a loading state.
    window.setTimeout(() => {
      setIsSubmitting(false);

      if (simulateError) {
        setErrorMessage(
          "Could not hold that chair right now (simulated server error). Please uncheck the test toggle and try again."
        );
        return;
      }

      const refNumber = Math.floor(1100 + Math.random() * 8800);
      setConfirmation({
        reference: `BK-${refNumber}`,
        serviceName: selectedService.name,
        dateLabel: selectedDateLabel,
        time: selectedSlot.time,
        durationMinutes: selectedService.durationMinutes,
        priceInr: selectedService.priceInr,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
      });
    }, 900);
  }

  function handleReset() {
    setConfirmation(null);
    setSlotId("");
    setErrorMessage("");
  }

  if (confirmation) {
    return (
      <div className="border border-hairline bg-ground-secondary/40 p-6 sm:p-10">
        <p className="mono-label text-accent">
          Ledger Entry Recorded (Mock Only)
        </p>
        <h2 className="serif-heading mt-3 text-3xl font-normal text-ink">
          Chair reserved for{" "}
          <span className="serif-accent">{confirmation.customerName}</span>.
        </h2>
        <p className="mono-copy mt-3 text-ink-secondary">
          No database write or payment happened yet — in Phases 2 to 6 this form
          will save to PostgreSQL and open Razorpay test checkout.
        </p>

        <dl className="mt-8 border-t border-hairline">
          {[
            ["Reference", confirmation.reference],
            ["Service", confirmation.serviceName],
            ["Date & Time", `${confirmation.dateLabel} · ${confirmation.time}`],
            ["Duration", `${confirmation.durationMinutes} MIN`],
            ["Tariff", formatInr(confirmation.priceInr)],
            ["Email", confirmation.customerEmail],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline py-3.5"
            >
              <dt className="mono-label text-muted">{label}</dt>
              <dd className="mono-copy font-bold tabular-nums text-ink">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={handleReset}
            className="mono-label border border-ink bg-ink px-5 py-3 text-ground transition-colors hover:bg-transparent hover:text-ink"
          >
            Reserve Another Chair
          </button>
          <Link
            href="/bookings"
            className="mono-label border border-hairline px-5 py-3 text-ink transition-colors hover:border-ink"
          >
            View My Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-10 lg:grid-cols-12"
    >
      {/* Left column: form inputs */}
      <div className="space-y-8 lg:col-span-8">
        {/* Step 1: Service */}
        <fieldset>
          <legend className="mono-label text-accent">01 · Service</legend>
          <div className="mt-3">
            <label htmlFor="service-select" className="sr-only">
              Select service
            </label>
            <select
              id="service-select"
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="mono-copy w-full border border-hairline bg-ground px-4 py-3 text-ink outline-none focus:border-accent"
            >
              {SERVICES.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.code} — {service.name} ({service.durationMinutes} min
                  · {formatInr(service.priceInr)})
                </option>
              ))}
            </select>
          </div>
        </fieldset>

        {/* Step 2: Date */}
        <fieldset>
          <legend className="mono-label text-accent">02 · Date</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {AVAILABLE_DATES.map((item) => {
              const isSelected = date === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleDateChange(item.value)}
                  className={`mono-label border px-4 py-3 text-left transition-colors ${
                    isSelected
                      ? "border-accent bg-ground-secondary text-ink"
                      : "border-hairline bg-transparent text-ink-secondary hover:border-ink hover:text-ink"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Step 3: Time slot */}
        <fieldset>
          <legend className="mono-label text-accent">03 · Open Slot</legend>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {slotsForDate.map((slot) => {
              const isSelected = slotId === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={!slot.isAvailable}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSlotId(slot.id);
                    setErrorMessage("");
                  }}
                  className={`mono-label border px-4 py-3 tabular-nums transition-colors ${
                    !slot.isAvailable
                      ? "cursor-not-allowed border-hairline bg-ground-secondary/40 text-muted line-through"
                      : isSelected
                        ? "border-accent bg-ground-secondary text-ink"
                        : "border-hairline bg-transparent text-ink hover:border-ink"
                  }`}
                >
                  {slot.time}
                  {!slot.isAvailable ? " · Full" : ""}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Step 4: Guest details */}
        <fieldset className="space-y-5">
          <legend className="mono-label text-accent">04 · Guest Details</legend>

          <div>
            <label htmlFor="guest-name" className="mono-label block text-muted">
              Full Name
            </label>
            <input
              id="guest-name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Aarav Mehta"
              className="mono-copy mt-2 w-full border border-hairline bg-ground px-4 py-3 text-ink outline-none placeholder:text-muted/70 focus:border-accent"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="guest-email"
                className="mono-label block text-muted"
              >
                Email
              </label>
              <input
                id="guest-email"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="aarav@example.com"
                className="mono-copy mt-2 w-full border border-hairline bg-ground px-4 py-3 text-ink outline-none placeholder:text-muted/70 focus:border-accent"
              />
            </div>

            <div>
              <label
                htmlFor="guest-phone"
                className="mono-label block text-muted"
              >
                Phone (India)
              </label>
              <input
                id="guest-phone"
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="mono-copy mt-2 w-full border border-hairline bg-ground px-4 py-3 text-ink outline-none placeholder:text-muted/70 focus:border-accent"
              />
            </div>
          </div>

          {/* Learning toggle for testing the error state */}
          <label className="flex cursor-pointer items-center gap-3 border border-hairline bg-ground-secondary/40 px-4 py-3">
            <input
              type="checkbox"
              checked={simulateError}
              onChange={(e) => setSimulateError(e.target.checked)}
              className="h-4 w-4 accent-[#141C2B]"
            />
            <span className="mono-label text-ink-secondary">
              Simulate server error on submit (to test error state)
            </span>
          </label>
        </fieldset>

        {/* Inline Error Message */}
        {errorMessage && (
          <div
            role="alert"
            className="border border-ink bg-ground-secondary px-4 py-3"
          >
            <p className="mono-label text-accent">Error</p>
            <p className="mono-copy mt-1 text-ink">{errorMessage}</p>
          </div>
        )}
      </div>

      {/* Right column: sticky ledger summary */}
      <aside className="lg:col-span-4">
        <div className="border border-hairline bg-ground-secondary/50 p-6 lg:sticky lg:top-[82px]">
          <p className="mono-label border-b border-hairline pb-3 text-accent">
            Summary
          </p>

          <dl className="mt-4 space-y-4">
            <div className="border-b border-hairline pb-3">
              <dt className="mono-label text-muted">Service</dt>
              <dd className="serif-heading mt-1 text-xl text-ink">
                {selectedService.name}
              </dd>
            </div>
            <div className="flex justify-between border-b border-hairline pb-3">
              <dt className="mono-label text-muted">Date</dt>
              <dd className="mono-copy tabular-nums text-ink">
                {selectedDateLabel}
              </dd>
            </div>
            <div className="flex justify-between border-b border-hairline pb-3">
              <dt className="mono-label text-muted">Time</dt>
              <dd className="mono-copy tabular-nums text-ink">
                {selectedSlot ? selectedSlot.time : "—"}
              </dd>
            </div>
            <div className="flex justify-between border-b border-hairline pb-3">
              <dt className="mono-label text-muted">Duration</dt>
              <dd className="mono-copy tabular-nums text-ink">
                {selectedService.durationMinutes} MIN
              </dd>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <dt className="mono-label text-ink">Total Tariff</dt>
              <dd className="mono-copy text-base font-bold tabular-nums text-ink">
                {formatInr(selectedService.priceInr)}
              </dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mono-label mt-6 w-full border border-ink bg-ink px-5 py-3.5 text-ground transition-colors hover:bg-transparent hover:text-ink disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? "Checking chair ledger..." : "Confirm Reservation"}
          </button>

          <p className="mono-copy mt-4 text-muted">
            Phase 1 preview: no real payment is collected yet.
          </p>
        </div>
      </aside>
    </form>
  );
}
