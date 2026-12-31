"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ServiceItem } from "@/components/ServiceCard";
import { useSession } from "@/lib/auth-client";
import { AVAILABLE_DATES, formatInr } from "@/lib/mock-data";

interface SlotItem {
  id: string;
  dateKey: string;
  label: string;
  isAvailable: boolean;
}

interface BookingFormProps {
  initialServiceId?: string;
}

interface Confirmation {
  reference: string;
  serviceName: string;
  dateKey: string;
  time: string;
  durationMinutes: number;
  priceInr: number;
  customerName: string;
  customerEmail: string;
}

export function BookingForm({ initialServiceId }: BookingFormProps) {
  const { data: session, isPending: sessionLoading } = useSession();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(true);

  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState(AVAILABLE_DATES[0].value);
  const [slotId, setSlotId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const effectiveName = customerName || session?.user?.name || "";
  const effectiveEmail = customerEmail || session?.user?.email || "";
  const effectivePhone =
    customerPhone || (session?.user as { phone?: string } | undefined)?.phone || "";

  // Load real services from GET /api/services
  useEffect(() => {
    let cancelled = false;
    async function loadServices() {
      setLoadingServices(true);
      try {
        const res = await fetch("/api/services");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load services.");
        const list: ServiceItem[] = data.services ?? [];
        if (!cancelled) {
          setServices(list);
          const matched = list.find(
            (s) => s.id === initialServiceId || s.slug === initialServiceId
          );
          setServiceId((matched ?? list[0])?.id ?? "");
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error ? err.message : "Could not load services."
          );
        }
      } finally {
        if (!cancelled) setLoadingServices(false);
      }
    }
    loadServices();
    return () => {
      cancelled = true;
    };
  }, [initialServiceId]);

  // Load real slots from GET /api/slots?date=...
  useEffect(() => {
    let cancelled = false;
    async function loadSlots() {
      setLoadingSlots(true);
      try {
        const res = await fetch(`/api/slots?date=${date}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load slots.");
        if (!cancelled) {
          setSlots(data.slots ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error ? err.message : "Could not load time slots."
          );
        }
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    }
    loadSlots();
    return () => {
      cancelled = true;
    };
  }, [date, confirmation]);

  const selectedService = services.find((s) => s.id === serviceId);
  const selectedSlot = slots.find((slot) => slot.id === slotId);
  const selectedDateLabel =
    AVAILABLE_DATES.find((d) => d.value === date)?.label ?? date;

  function handleDateChange(newDate: string) {
    setDate(newDate);
    setSlotId("");
    setErrorMessage("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (!serviceId) {
      setErrorMessage("Please wait for services to load.");
      return;
    }
    if (!slotId) {
      setErrorMessage("Please choose an open time slot before continuing.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          slotId,
          customerName: effectiveName,
          customerEmail: effectiveEmail,
          customerPhone: effectivePhone,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error ?? "Could not create booking.");
        return;
      }

      const b = data.booking;
      setConfirmation({
        reference: b.reference,
        serviceName: b.service.name,
        dateKey: b.slot.dateKey,
        time: b.slot.label,
        durationMinutes: b.service.durationMinutes,
        priceInr: b.priceInr,
        customerName: b.user.name,
        customerEmail: b.user.email,
      });
    } catch {
      setErrorMessage("Network error while saving booking. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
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
          Saved in PostgreSQL · Status: Pending Payment
        </p>
        <h2 className="serif-heading mt-3 text-3xl font-normal text-ink">
          Chair held for{" "}
          <span className="serif-accent">{confirmation.customerName}</span>.
        </h2>
        <p className="mono-copy mt-3 text-ink-secondary">
          This reservation is now stored in your Neon database — refresh the
          page or visit My Bookings to see it persist.
        </p>

        <dl className="mt-8 border-t border-hairline">
          {[
            ["Reference", confirmation.reference],
            ["Service", confirmation.serviceName],
            ["Date & Time", `${confirmation.dateKey} · ${confirmation.time}`],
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
              disabled={loadingServices}
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="mono-copy w-full border border-hairline bg-ground px-4 py-3 text-ink outline-none focus:border-accent"
            >
              {loadingServices && <option>Loading services from Neon...</option>}
              {services.map((service) => (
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
          {loadingSlots ? (
            <p className="mono-copy mt-3 text-muted">Loading open slots...</p>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {slots.map((slot) => {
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
                    {slot.label}
                    {!slot.isAvailable ? " · Full" : ""}
                  </button>
                );
              })}
            </div>
          )}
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
              value={effectiveName}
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
                value={effectiveEmail}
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
                value={effectivePhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="mono-copy mt-2 w-full border border-hairline bg-ground px-4 py-3 text-ink outline-none placeholder:text-muted/70 focus:border-accent"
              />
            </div>
          </div>

          {!sessionLoading && !session && (
            <div className="border border-hairline bg-ground-secondary/60 px-4 py-3">
              <p className="mono-copy text-ink">
                You must be signed in to reserve a chair.{" "}
                <Link href="/login" className="text-accent underline">
                  Sign in or create an account →
                </Link>
              </p>
            </div>
          )}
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
                {selectedService ? selectedService.name : "—"}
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
                {selectedSlot ? selectedSlot.label : "—"}
              </dd>
            </div>
            <div className="flex justify-between border-b border-hairline pb-3">
              <dt className="mono-label text-muted">Duration</dt>
              <dd className="mono-copy tabular-nums text-ink">
                {selectedService ? `${selectedService.durationMinutes} MIN` : "—"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between pt-1">
              <dt className="mono-label text-ink">Total Tariff</dt>
              <dd className="mono-copy text-base font-bold tabular-nums text-ink">
                {selectedService ? formatInr(selectedService.priceInr) : "—"}
              </dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={isSubmitting || loadingServices}
            className="mono-label mt-6 w-full border border-ink bg-ink px-5 py-3.5 text-ground transition-colors hover:bg-transparent hover:text-ink disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? "Saving to Neon..." : "Confirm Reservation"}
          </button>

          <p className="mono-copy mt-4 text-muted">
            Validated on the server with Zod; price read from PostgreSQL.
          </p>
        </div>
      </aside>
    </form>
  );
}
