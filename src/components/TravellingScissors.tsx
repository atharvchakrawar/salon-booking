"use client";

import { useEffect, useRef } from "react";

interface Stop {
  /** Normalized scroll position across the full document height (0 to 1) */
  at: number;
  /** Viewport X center in percent */
  x: number;
  /** Viewport Y center in percent */
  y: number;
  /** Rotation angle in degrees */
  rotate: number;
  /** Uniform scale multiplier */
  scale: number;
  /** Visibility opacity (0 to 1) */
  opacity: number;
}

const KEYFRAMES: Stop[] = [
  { at: 0.0, x: 76, y: 44, rotate: -26, scale: 1.06, opacity: 1 },
  { at: 0.16, x: 72, y: 64, rotate: -8, scale: 0.94, opacity: 0.92 },
  { at: 0.34, x: 16, y: 72, rotate: 20, scale: 0.78, opacity: 0.78 },
  { at: 0.52, x: 86, y: 26, rotate: -38, scale: 0.74, opacity: 0.72 },
  { at: 0.68, x: 16, y: 74, rotate: 14, scale: 0.72, opacity: 0.68 },
  { at: 0.8, x: 12, y: 58, rotate: 28, scale: 0.62, opacity: 0 },
];

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function sampleStops(progress: number): Stop {
  const clamped = Math.max(0, Math.min(1, progress));
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    const start = KEYFRAMES[i];
    const end = KEYFRAMES[i + 1];
    if (clamped >= start.at && clamped <= end.at) {
      const localT = (clamped - start.at) / (end.at - start.at || 1);
      const eased = easeInOut(localT);
      return {
        at: clamped,
        x: lerp(start.x, end.x, eased),
        y: lerp(start.y, end.y, eased),
        rotate: lerp(start.rotate, end.rotate, eased),
        scale: lerp(start.scale, end.scale, eased),
        opacity: lerp(start.opacity, end.opacity, eased),
      };
    }
  }
  return KEYFRAMES[KEYFRAMES.length - 1];
}

export function TravellingScissors() {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = elementRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let rafId = 0;

    const applyFrame = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = window.scrollY / maxScroll;
      const frame = sampleStops(progress);

      el.style.left = `${frame.x}vw`;
      el.style.top = `${frame.y}vh`;
      el.style.transform = `translate(-50%, -50%) rotate(${frame.rotate}deg) scale(${frame.scale})`;
      el.style.opacity = `${frame.opacity}`;
      el.style.visibility = frame.opacity <= 0.01 ? "hidden" : "visible";
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(applyFrame);
    };

    applyFrame();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      ref={elementRef}
      aria-hidden="true"
      className="travelling-scissors pointer-events-none fixed z-20 hidden w-[250px] select-none md:block lg:w-[320px]"
      style={{
        left: "76vw",
        top: "44vh",
        transform: "translate(-50%, -50%) rotate(-26deg) scale(1.06)",
        filter: "drop-shadow(0 22px 22px rgba(20, 28, 43, 0.20))",
        willChange: "transform, left, top, opacity",
      }}
    >
      {/* Clean editorial vector cut-out of classic salon offset shears */}
      <svg
        viewBox="0 0 420 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full"
      >
        {/* Lower blade + tang + thumb ring */}
        <g>
          {/* Tapered lower steel blade */}
          <path
            d="M 192 98 L 404 118 C 408 119, 408 122, 403 123 L 190 112 Z"
            fill="#CBD0D8"
            stroke="#141C2B"
            strokeWidth="1.4"
          />
          <path
            d="M 198 103 L 392 120"
            stroke="#EFE9DD"
            strokeWidth="1.1"
            opacity="0.7"
          />
          {/* Lower shank */}
          <path
            d="M 194 106 L 122 126 C 110 130, 99 138, 92 146"
            stroke="#141C2B"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 194 106 L 122 126 C 110 130, 99 138, 92 146"
            stroke="#AEB5C0"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          {/* Thumb ring (outer + inner cutout feel via thick ring) */}
          <ellipse
            cx="74"
            cy="148"
            rx="28"
            ry="23"
            transform="rotate(-14 74 148)"
            stroke="#141C2B"
            strokeWidth="11"
          />
          <ellipse
            cx="74"
            cy="148"
            rx="28"
            ry="23"
            transform="rotate(-14 74 148)"
            stroke="#D6DAE0"
            strokeWidth="7"
          />
          {/* Classic pinky finger rest (tang) */}
          <path
            d="M 48 158 C 28 164, 18 169, 10 162"
            stroke="#141C2B"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M 48 158 C 28 164, 18 169, 10 162"
            stroke="#BFC5CE"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </g>

        {/* Upper blade + offset finger ring */}
        <g>
          {/* Tapered upper steel blade */}
          <path
            d="M 190 108 L 398 62 C 403 61, 405 64, 400 66 L 196 100 Z"
            fill="#E2E5EA"
            stroke="#141C2B"
            strokeWidth="1.4"
          />
          <path
            d="M 198 102 L 386 66"
            stroke="#FFFFFF"
            strokeWidth="1.4"
            opacity="0.85"
          />
          {/* Subtle ink-blue precision bevel line on upper blade */}
          <path
            d="M 218 100 L 394 64"
            stroke="#2C4A8F"
            strokeWidth="0.9"
            opacity="0.6"
          />
          {/* Upper shank */}
          <path
            d="M 193 99 L 126 76 C 114 72, 106 66, 98 60"
            stroke="#141C2B"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 193 99 L 126 76 C 114 72, 106 66, 98 60"
            stroke="#C7CCD4"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          {/* Upper finger ring */}
          <ellipse
            cx="78"
            cy="56"
            rx="27"
            ry="22"
            transform="rotate(14 78 56)"
            stroke="#141C2B"
            strokeWidth="11"
          />
          <ellipse
            cx="78"
            cy="56"
            rx="27"
            ry="22"
            transform="rotate(14 78 56)"
            stroke="#E5E7EB"
            strokeWidth="7"
          />
        </g>

        {/* Tension pivot screw */}
        <circle cx="195" cy="102" r="9" fill="#141C2B" />
        <circle cx="195" cy="102" r="6.5" fill="#D5D9DF" />
        <circle cx="195" cy="102" r="2.8" fill="#2C4A8F" />
        <line
          x1="191.5"
          y1="98.5"
          x2="198.5"
          y2="105.5"
          stroke="#141C2B"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}
