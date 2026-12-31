import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminPreview } from "@/components/AdminPreview";
import { getServerSession } from "@/lib/session";

export default async function AdminPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8">
        <div className="max-w-lg border border-ink bg-ground-secondary/40 p-8">
          <p className="mono-label text-accent">403 · Access Restricted</p>
          <h1 className="serif-heading mt-3 text-3xl font-normal text-ink">
            Studio desk access required.
          </h1>
          <p className="mono-copy mt-3 text-ink-secondary">
            You are signed in as a customer ({session.user.email}). Only staff
            accounts with the ADMIN role can view this desk.
          </p>
          <Link
            href="/bookings"
            className="mono-label mt-6 inline-block border border-ink bg-ink px-5 py-3 text-ground hover:bg-transparent hover:text-ink"
          >
            Go to My Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
      <div className="max-w-2xl">
        <p className="mono-label text-accent">
          Studio Desk · {session.user.name}
        </p>
        <h1
          className="serif-heading mt-4 font-normal leading-[1.08] text-ink"
          style={{ fontSize: "clamp(32px, 4vw, 56px)" }}
        >
          Daily chairs & <span className="serif-accent">settlements</span>.
        </h1>
        <p className="mono-copy mt-4 text-ink-secondary">
          Protected by Better Auth session & ADMIN role verification. Real
          Razorpay refunds connect in Phase 6.
        </p>
      </div>

      <div className="mt-12">
        <AdminPreview />
      </div>
    </div>
  );
}
