import Link from "next/link";
import { SALON_INFO } from "@/lib/mock-data";

export function Footer() {
  return (
    <footer className="border-t border-hairline bg-ground">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="mono-label flex flex-wrap gap-x-6 gap-y-2 text-muted">
          <span>© 2026 {SALON_INFO.name}</span>
          <span>{SALON_INFO.city}</span>
          <span>{SALON_INFO.hours}</span>
        </div>

        <div className="mono-label flex flex-wrap gap-x-6 gap-y-2 text-ink-secondary">
          <Link href="/services" className="hover:text-accent">
            Services
          </Link>
          <Link href="/book" className="hover:text-accent">
            Reserve
          </Link>
          <Link href="/bookings" className="hover:text-accent">
            Bookings
          </Link>
          <span className="text-muted">Phase 1 · Mock Data</span>
        </div>
      </div>
    </footer>
  );
}
