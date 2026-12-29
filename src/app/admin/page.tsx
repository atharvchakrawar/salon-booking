import { AdminPreview } from "@/components/AdminPreview";

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
      <div className="max-w-2xl">
        <p className="mono-label text-accent">Studio Desk · Admin Preview</p>
        <h1
          className="serif-heading mt-4 font-normal leading-[1.08] text-ink"
          style={{ fontSize: "clamp(32px, 4vw, 56px)" }}
        >
          Daily chairs & <span className="serif-accent">settlements</span>.
        </h1>
        <p className="mono-copy mt-4 text-ink-secondary">
          Phase 1 preview only — this page has no password lock yet. Role-based
          admin protection is added in Phase 4, and real refunds in Phase 6.
        </p>
      </div>

      <div className="mt-12">
        <AdminPreview />
      </div>
    </div>
  );
}
