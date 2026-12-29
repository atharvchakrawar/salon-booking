"use client";

import Link from "next/link";
import { useState } from "react";

const NAV_LINKS = [
  { href: "/services", label: "Services" },
  { href: "/bookings", label: "Bookings" },
  { href: "/admin", label: "Admin" },
  { href: "/login", label: "Sign In" },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-30 h-[58px] border-b border-hairline bg-ground/88 backdrop-blur-[12px]">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="serif-heading text-[19px] font-medium tracking-[-0.02em] text-ink"
        >
          Aura<span className="text-accent">.</span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="mono-label text-ink-secondary transition-colors hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/book"
            className="mono-label border border-ink bg-ink px-4 py-2 text-ground transition-colors hover:bg-transparent hover:text-ink"
          >
            Book Chair
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          className="mono-label inline-flex h-9 items-center border border-hairline px-3 text-ink md:hidden"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {/* Mobile dropdown panel */}
      {menuOpen && (
        <nav className="border-b border-hairline bg-ground px-5 py-5 md:hidden">
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="mono-label border-b border-hairline pb-3 text-ink hover:text-accent"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/book"
              onClick={() => setMenuOpen(false)}
              className="mono-label mt-1 border border-ink bg-ink px-4 py-3 text-center text-ground"
            >
              Book Chair
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
