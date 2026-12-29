"use client";

import { useEffect, useRef } from "react";

interface SpreadWordmarkProps {
  text: string;
  /** When true, letters spread outward and sink as the user scrolls past the hero */
  scrollSpread?: boolean;
  className?: string;
}

export function SpreadWordmark({
  text,
  scrollSpread = false,
  className = "",
}: SpreadWordmarkProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const letters = text.split("");
  const centerIndex = (letters.length - 1) / 2;

  useEffect(() => {
    if (!scrollSpread) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let rafId = 0;

    const update = () => {
      // Progress across the first 700px of scroll (clamped 0 to 1)
      const progress = Math.max(0, Math.min(1, window.scrollY / 700));
      const row = rowRef.current;

      if (row) {
        // Sink baseline downward noticeably (>100px movement across 700px scroll)
        row.style.transform = `translateY(${16 + progress * 48}%)`;
      }

      letterRefs.current.forEach((span, idx) => {
        if (!span) return;
        const distanceFromCenter = idx - centerIndex;
        const shiftX = distanceFromCenter * progress * 18;
        span.style.transform = `translateX(${shiftX}px)`;
      });
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, [centerIndex, scrollSpread]);

  return (
    <div
      className={`overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <div
        ref={rowRef}
        className={`serif-heading flex w-[104%] -ml-[2%] items-end justify-between font-medium leading-[0.8] tracking-[-0.04em] text-ink ${
          scrollSpread ? "hero-load" : ""
        }`}
        style={{
          fontSize: "clamp(48px, 13.8vw, 210px)",
          transform: "translateY(16%)",
          willChange: scrollSpread ? "transform" : undefined,
        }}
      >
        {letters.map((char, index) => (
          <span
            key={`${char}-${index}`}
            ref={(el) => {
              letterRefs.current[index] = el;
            }}
            className="inline-block"
            style={{ willChange: scrollSpread ? "transform" : undefined }}
          >
            {char}
          </span>
        ))}
      </div>
    </div>
  );
}
