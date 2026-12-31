import Link from "next/link";
import { formatInr } from "@/lib/mock-data";

export interface ServiceItem {
  id: string;
  slug: string;
  code: string;
  name: string;
  category: string;
  description: string;
  durationMinutes: number;
  priceInr: number;
}

interface ServiceCardProps {
  service: ServiceItem;
}

export function ServiceCard({ service }: ServiceCardProps) {
  return (
    <article className="flex h-full flex-col border border-hairline bg-ground p-6">
      <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3">
        <span className="mono-label text-accent">
          {service.code} · {service.category}
        </span>
        <span className="mono-label tabular-nums text-muted">
          {service.durationMinutes} min
        </span>
      </div>

      <h3 className="serif-heading mt-5 text-2xl font-normal text-ink">
        {service.name}
      </h3>
      <p className="mono-copy mt-3 flex-1 text-ink-secondary">
        {service.description}
      </p>

      <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4">
        <span className="mono-copy font-bold tabular-nums text-ink">
          {formatInr(service.priceInr)}
        </span>
        <Link
          href={`/book?service=${service.slug}`}
          className="mono-label border border-ink px-4 py-2 text-ink transition-colors hover:bg-ink hover:text-ground"
        >
          Reserve →
        </Link>
      </div>
    </article>
  );
}
