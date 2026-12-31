import Link from "next/link";
import { connection } from "next/server";
import { CutDemonstration } from "@/components/CutDemonstration";
import { MotionController } from "@/components/MotionController";
import { SpreadWordmark } from "@/components/SpreadWordmark";
import { TravellingScissors } from "@/components/TravellingScissors";
import {
  ARGUMENT_ROWS,
  MATERIAL_ROWS,
  SALON_INFO,
  formatInr,
} from "@/lib/mock-data";
import { prisma } from "@/lib/prisma";

export default async function HomePage() {
  await connection();
  const services = await prisma.service.findMany({
    where: { isActive: true },
    orderBy: { code: "asc" },
  });

  const prices = services.map((s) => s.priceInr);
  const minPrice = prices.length ? Math.min(...prices) : 499;
  const maxPrice = prices.length ? Math.max(...prices) : 3499;

  return (
    <div className="relative bg-ground text-ink">
      <MotionController />
      <TravellingScissors />

      {/* 1. HERO — secondary ground, copy ≤ 46vw, bottom spec strip, spread wordmark */}
      <section className="relative flex min-h-[calc(100svh-58px)] flex-col overflow-hidden bg-ground-secondary pt-12 sm:pt-16">
        <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-5 sm:px-8">
          <div className="hero-load md:max-w-[46vw]">
            <p className="mono-label text-accent">
              NO. 01 · {SALON_INFO.city}
            </p>
            <h1
              className="serif-heading mt-5 font-normal leading-[1.06] text-ink"
              style={{ fontSize: "clamp(32px, 4.6vw, 68px)" }}
            >
              Quiet precision,{" "}
              <span className="serif-accent">sheared to order</span> on an open
              chair ledger.
            </h1>
            <p className="mono-copy mt-6 max-w-xl text-ink-secondary">
              {SALON_INFO.tagline}
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/book"
                className="mono-label border border-ink bg-ink px-6 py-3 text-ground transition-colors hover:bg-transparent hover:text-ink"
              >
                Reserve a Chair
              </Link>
              <Link
                href="/services"
                className="mono-label border border-hairline bg-transparent px-6 py-3 text-ink transition-colors hover:border-ink"
              >
                Read Tariff Ledger
              </Link>
            </div>
          </div>

          {/* Hairline-topped spec strip pinned to bottom via mt-auto */}
          <div className="mt-auto grid grid-cols-2 gap-6 border-t border-hairline pt-5 pb-4 sm:grid-cols-4">
            <div>
              <p className="mono-label text-muted">Hours</p>
              <p className="mono-copy mt-1 tabular-nums text-ink">
                10:00 – 20:00
              </p>
            </div>
            <div>
              <p className="mono-label text-muted">Chairs</p>
              <p className="mono-copy mt-1 tabular-nums text-ink">
                {SALON_INFO.chairs} Stations
              </p>
            </div>
            <div>
              <p className="mono-label text-muted">Tariff Range</p>
              <p className="mono-copy mt-1 tabular-nums text-ink">
                {formatInr(minPrice)} – {formatInr(maxPrice)}
              </p>
            </div>
            <div>
              <p className="mono-label text-muted">Services</p>
              <p className="mono-copy mt-1 tabular-nums text-ink">
                {services.length} Listed
              </p>
            </div>
          </div>
        </div>

        {/* Full-width spread wordmark cropped at the hero foot */}
        <SpreadWordmark text={SALON_INFO.wordmark} scrollSpread />
      </section>

      {/* 2. ARGUMENT — two-column statement paired with hairline-ruled rows */}
      <section className="relative z-10 border-t border-hairline bg-ground">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-28">
          <div className="reveal lg:col-span-5">
            <p className="mono-label text-accent">I. The Practice</p>
            <h2
              className="serif-heading mt-4 font-normal leading-[1.12] text-ink"
              style={{ fontSize: "clamp(28px, 3.2vw, 46px)" }}
            >
              An appointment should feel{" "}
              <span className="serif-accent">deliberate</span>, never hurried.
            </h2>
            <p className="mono-copy mt-5 max-w-md text-ink-secondary">
              Most booking desks treat chairs like overflow seating. We keep
              four quiet stations on a single printed clock — exact minutes,
              published prices, and room to finish cleanly.
            </p>
          </div>

          <div className="reveal lg:col-span-7">
            <div className="border-t border-hairline">
              {ARGUMENT_ROWS.map((row) => (
                <div
                  key={row.label}
                  className="grid gap-3 border-b border-hairline py-6 sm:grid-cols-[1fr_auto] sm:items-baseline"
                >
                  <div>
                    <p className="mono-label text-accent">{row.label}</p>
                    <p className="mono-copy mt-2 max-w-lg text-ink-secondary">
                      {row.description}
                    </p>
                  </div>
                  <p className="mono-label tabular-nums text-ink sm:text-right">
                    {row.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. DEMONSTRATION — variant picker + self-drawing SVG shear line */}
      <section className="relative z-10 border-t border-hairline bg-ground">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 lg:py-28">
          <div className="reveal max-w-2xl">
            <p className="mono-label text-accent">II. The Cut, Drawn</p>
            <h2
              className="serif-heading mt-4 font-normal leading-[1.12] text-ink"
              style={{ fontSize: "clamp(28px, 3.2vw, 46px)" }}
            >
              Four signatures traced at{" "}
              <span className="serif-accent">blade tension</span>.
            </h2>
            <p className="mono-copy mt-4 text-ink-secondary">
              Select a profile below to watch the shear line draw itself and
              inspect the elevation angle, chair time, and tariff underneath.
            </p>
          </div>

          <CutDemonstration />
        </div>
      </section>

      {/* 4. MATERIAL — two-column craft notes against hairline rows */}
      <section className="relative z-10 border-t border-hairline bg-ground-secondary/60">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-28">
          <div className="reveal lg:col-span-5">
            <p className="mono-label text-accent">III. Tools & Material</p>
            <h2
              className="serif-heading mt-4 font-normal leading-[1.12] text-ink"
              style={{ fontSize: "clamp(28px, 3.2vw, 46px)" }}
            >
              Steel, water, and{" "}
              <span className="serif-accent">unhurried prep</span>.
            </h2>
            <p className="mono-copy mt-5 max-w-md text-ink-secondary">
              Every station carries the same forged shears, filtered basin
              water, and ammonia-free formulations so results stay predictable
              from visit to visit.
            </p>
          </div>

          <div className="reveal lg:col-span-7">
            <div className="border-t border-hairline">
              {MATERIAL_ROWS.map((row) => (
                <div
                  key={row.label}
                  className="grid gap-3 border-b border-hairline py-6 sm:grid-cols-[1fr_auto] sm:items-baseline"
                >
                  <div>
                    <p className="mono-label text-accent">{row.label}</p>
                    <p className="mono-copy mt-2 max-w-lg text-ink-secondary">
                      {row.description}
                    </p>
                  </div>
                  <p className="mono-label tabular-nums text-ink sm:text-right">
                    {row.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. MEASUREMENTS / TARIFF LEDGER — live from Neon PostgreSQL */}
      <section className="relative z-10 border-t border-hairline bg-ground">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 lg:py-28">
          <div className="reveal flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mono-label text-accent">IV. Tariff Ledger</p>
              <h2
                className="serif-heading mt-4 font-normal leading-[1.12] text-ink"
                style={{ fontSize: "clamp(28px, 3.2vw, 46px)" }}
              >
                Every service, <span className="serif-accent">measured</span>.
              </h2>
            </div>
            <Link
              href="/services"
              className="mono-label border-b border-ink pb-0.5 text-ink hover:border-accent hover:text-accent"
            >
              Filter by category →
            </Link>
          </div>

          <div className="reveal mt-10 border-t border-hairline">
            {services.map((service) => (
              <Link
                key={service.id}
                href={`/book?service=${service.slug}`}
                className="group grid gap-3 border-b border-hairline py-5 transition-colors hover:bg-ground-secondary/50 sm:grid-cols-[160px_1fr_auto] sm:items-baseline sm:px-2"
              >
                <span className="mono-label text-accent">
                  {service.code} · {service.category}
                </span>
                <div>
                  <span className="serif-heading text-xl font-normal text-ink group-hover:text-accent">
                    {service.name}
                  </span>
                  <p className="mono-copy mt-1 text-ink-secondary">
                    {service.description}
                  </p>
                </div>
                <span className="mono-copy font-bold tabular-nums text-ink sm:text-right">
                  {service.durationMinutes} MIN · {formatInr(service.priceInr)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CLOSE — headline with italic accent, fine print, two buttons, cropped wordmark */}
      <section className="relative z-10 overflow-hidden border-t border-hairline bg-ground-secondary pt-20">
        <div className="mx-auto max-w-[1400px] px-5 pb-14 sm:px-8">
          <div className="reveal flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <p className="mono-label text-accent">V. Open Ledger</p>
              <h2
                className="serif-heading mt-4 font-normal leading-[1.08] text-ink"
                style={{ fontSize: "clamp(30px, 3.8vw, 56px)" }}
              >
                Take the next <span className="serif-accent">quiet hour</span>.
              </h2>
              <p className="mono-copy mt-4 text-ink-secondary">
                {SALON_INFO.hours} · {SALON_INFO.city} · {SALON_INFO.phone}.
                Bookings now save directly to PostgreSQL; Razorpay test
                checkout connects in Phase 6.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 lg:justify-end">
              <Link
                href="/book"
                className="mono-label border border-ink bg-ink px-6 py-3 text-ground transition-colors hover:bg-transparent hover:text-ink"
              >
                Reserve a Chair
              </Link>
              <Link
                href="/bookings"
                className="mono-label border border-hairline bg-transparent px-6 py-3 text-ink transition-colors hover:border-ink"
              >
                Manage Bookings
              </Link>
            </div>
          </div>
        </div>

        <SpreadWordmark text={SALON_INFO.wordmark} />
      </section>
    </div>
  );
}
