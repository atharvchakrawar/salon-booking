import { BookingForm } from "@/components/BookingForm";

interface BookPageProps {
  searchParams: Promise<{ service?: string }>;
}

export default async function BookPage({ searchParams }: BookPageProps) {
  const params = await searchParams;

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
      <div className="max-w-2xl">
        <p className="mono-label text-accent">Appointment Ledger</p>
        <h1
          className="serif-heading mt-4 font-normal leading-[1.08] text-ink"
          style={{ fontSize: "clamp(32px, 4vw, 56px)" }}
        >
          Reserve your <span className="serif-accent">quiet hour</span>.
        </h1>
        <p className="mono-copy mt-4 text-ink-secondary">
          Select a service, date, and open chair slot. Use the test toggle if
          you want to inspect the loading and error states.
        </p>
      </div>

      <div className="mt-12 border-t border-hairline pt-10">
        <BookingForm initialServiceId={params.service} />
      </div>
    </div>
  );
}
