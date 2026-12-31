"use client";

import { useEffect, useState } from "react";
import { ServiceCard, ServiceItem } from "@/components/ServiceCard";

const CATEGORIES = ["ALL", "HAIR", "SKIN", "GROOMING", "NAILS"] as const;
type CategoryFilter = (typeof CATEGORIES)[number];

export function ServicesCatalog() {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("ALL");
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadServices() {
      setIsLoading(true);
      setError("");
      try {
        const query =
          selectedCategory === "ALL" ? "" : `?category=${selectedCategory}`;
        const response = await fetch(`/api/services${query}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Failed to load services.");
        }
        if (!cancelled) {
          setServices(data.services ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load services."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadServices();
    return () => {
      cancelled = true;
    };
  }, [selectedCategory]);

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
          {isLoading ? "Loading..." : `Showing ${services.length}`}
        </p>
      </div>

      {error && (
        <div role="alert" className="mt-8 border border-ink bg-ground-secondary p-4">
          <p className="mono-label text-accent">Error</p>
          <p className="mono-copy mt-1 text-ink">{error}</p>
        </div>
      )}

      {!isLoading && !error && services.length === 0 && (
        <div className="mt-8 border border-hairline p-8 text-center">
          <p className="mono-copy text-muted">No services found in this category.</p>
        </div>
      )}

      {/* Responsive service ledger grid */}
      {!error && (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      )}
    </div>
  );
}
