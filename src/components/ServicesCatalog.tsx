"use client";

import { useState } from "react";
import { ServiceCard } from "@/components/ServiceCard";
import { SERVICES, ServiceCategory } from "@/lib/mock-data";

const CATEGORIES: Array<"All" | ServiceCategory> = [
  "All",
  "Hair",
  "Skin",
  "Grooming",
  "Nails",
];

export function ServicesCatalog() {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ServiceCategory
  >("All");

  const filteredServices =
    selectedCategory === "All"
      ? SERVICES
      : SERVICES.filter((service) => service.category === selectedCategory);

  return (
    <div>
      {/* Filter bar using aria-pressed */}
      <div
        className="flex flex-wrap items-center justify-between gap-4 border-y border-hairline py-4"
        role="group"
        aria-label="Filter services by category"
      >
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedCategory(category)}
                className={`mono-label border px-4 py-2 transition-colors ${
                  isActive
                    ? "border-accent bg-ground-secondary text-ink"
                    : "border-hairline bg-transparent text-ink-secondary hover:border-ink hover:text-ink"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <p className="mono-label tabular-nums text-muted">
          Showing {filteredServices.length} of {SERVICES.length}
        </p>
      </div>

      {/* Responsive service ledger grid */}
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredServices.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </div>
  );
}
