"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CUT_VARIANTS, formatInr } from "@/lib/mock-data";

export function CutDemonstration() {
  const [selectedId, setSelectedId] = useState(CUT_VARIANTS[0].id);
  const [hasEntered, setHasEntered] = useState(false);

  const sectionRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  const activeVariant =
    CUT_VARIANTS.find((variant) => variant.id === selectedId) ??
    CUT_VARIANTS[0];

  // Observe panel entry once so the SVG line draws itself when scrolled into view.
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Measure the active SVG path with getTotalLength() and animate strokeDashoffset -> 0.
  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;

    const length = path.getTotalLength();
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      path.style.transition = "none";
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = "0";
      return;
    }

    if (!hasEntered) {
      path.style.transition = "none";
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = `${length}`;
      return;
    }

    path.style.transition = "none";
    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;

    // Force browser to register starting offset before starting the 2s draw transition.
    path.getBoundingClientRect();

    const rafId = requestAnimationFrame(() => {
      path.style.transition =
        "stroke-dashoffset 2000ms cubic-bezier(0.22, 1, 0.36, 1)";
      path.style.strokeDashoffset = "0";
    });

    return () => cancelAnimationFrame(rafId);
  }, [activeVariant.pathD, hasEntered]);

  return (
    <div ref={sectionRef} className="mt-10">
      {/* Variant Picker Buttons using aria-pressed */}
      <div
        className="flex flex-wrap gap-3"
        role="group"
        aria-label="Haircut line variants"
      >
        {CUT_VARIANTS.map((variant) => {
          const isActive = variant.id === activeVariant.id;
          return (
            <button
              key={variant.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelectedId(variant.id)}
              className={`mono-label border px-4 py-2.5 transition-colors ${
                isActive
                  ? "border-accent bg-ground-secondary text-ink"
                  : "border-hairline bg-transparent text-ink-secondary hover:border-ink hover:text-ink"
              }`}
            >
              {variant.label}
            </button>
          );
        })}
      </div>

      {/* Hairline-bordered SVG Drafting Panel */}
      <div className="mt-6 border border-hairline bg-ground-secondary/40 p-6 sm:p-10">
        <div className="flex items-center justify-between border-b border-hairline pb-3">
          <span className="mono-label text-accent">
            FIG. {CUT_VARIANTS.findIndex((v) => v.id === activeVariant.id) + 1} ·{" "}
            {activeVariant.label}
          </span>
          <span className="mono-label text-muted">
            SCALE 1:1 · SHEAR LINE
          </span>
        </div>

        <svg
          viewBox="0 0 640 220"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mt-6 h-auto w-full"
          role="img"
          aria-label={`Cut geometry diagram for ${activeVariant.label}`}
        >
          {/* Drafting reference grid lines (hairlines only) */}
          <line x1="48" y1="40" x2="592" y2="40" stroke="rgba(20,28,43,0.10)" />
          <line x1="48" y1="110" x2="592" y2="110" stroke="rgba(20,28,43,0.10)" />
          <line x1="48" y1="180" x2="592" y2="180" stroke="rgba(20,28,43,0.10)" />
          <line x1="184" y1="24" x2="184" y2="196" stroke="rgba(20,28,43,0.08)" />
          <line x1="320" y1="24" x2="320" y2="196" stroke="rgba(20,28,43,0.08)" />
          <line x1="456" y1="24" x2="456" y2="196" stroke="rgba(20,28,43,0.08)" />

          {/* Subtle dashed crown-to-nape anatomical guide */}
          <path
            d="M 48 168 Q 320 140 592 54"
            stroke="rgba(20,28,43,0.22)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />

          {/* Tick markers at endpoints */}
          <line x1="48" y1="24" x2="48" y2="196" stroke="rgba(20,28,43,0.24)" />
          <line x1="592" y1="24" x2="592" y2="196" stroke="rgba(20,28,43,0.24)" />

          {/* Primary drawn path — bound to getTotalLength() animation */}
          <path
            ref={pathRef}
            d={activeVariant.pathD}
            stroke="#2C4A8F"
            strokeWidth={activeVariant.strokeWidth}
            strokeLinecap="round"
            fill="none"
          />
        </svg>

        <p className="mono-copy mt-4 text-ink-secondary">
          {activeVariant.note}
        </p>

        {/* Three Monospaced Facts Printed Beneath */}
        <div className="mt-6 grid gap-4 border-t border-hairline pt-5 sm:grid-cols-3">
          <div>
            <p className="mono-label text-accent">Elevation</p>
            <p className="mono-copy mt-1 tabular-nums text-ink">
              {activeVariant.elevation}
            </p>
          </div>
          <div>
            <p className="mono-label text-accent">Chair Time</p>
            <p className="mono-copy mt-1 tabular-nums text-ink">
              {activeVariant.durationMinutes} MIN
            </p>
          </div>
          <div className="flex items-end justify-between sm:block">
            <div>
              <p className="mono-label text-accent">Tariff</p>
              <p className="mono-copy mt-1 font-bold tabular-nums text-ink">
                {formatInr(activeVariant.priceInr)}
              </p>
            </div>
            <Link
              href={`/book?service=${activeVariant.serviceId}`}
              className="mono-label inline-block border-b border-ink pb-0.5 text-ink hover:border-accent hover:text-accent sm:mt-2"
            >
              Reserve this cut →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
