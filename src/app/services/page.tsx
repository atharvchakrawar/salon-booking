import { ServicesCatalog } from "@/components/ServicesCatalog";
import { SALON_INFO, SERVICES } from "@/lib/mock-data";

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
      <div className="max-w-2xl">
        <p className="mono-label text-accent">
          Tariff Ledger · {SALON_INFO.city}
        </p>
        <h1
          className="serif-heading mt-4 font-normal leading-[1.08] text-ink"
          style={{ fontSize: "clamp(32px, 4vw, 56px)" }}
        >
          All {SERVICES.length} services,{" "}
          <span className="serif-accent">priced upfront</span>.
        </h1>
        <p className="mono-copy mt-4 text-ink-secondary">
          Filter by discipline below. Every tariff and chair duration matches
          what appears on the booking ledger.
        </p>
      </div>

      <div className="mt-12">
        <ServicesCatalog />
      </div>
    </div>
  );
}
