import { redirect } from "next/navigation";
import { BookingsManager } from "@/components/BookingsManager";
import { getServerSession } from "@/lib/session";

export default async function BookingsPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
      <div className="max-w-2xl">
        <p className="mono-label text-accent">
          Guest Ledger · {session.user.name}
        </p>
        <h1
          className="serif-heading mt-4 font-normal leading-[1.08] text-ink"
          style={{ fontSize: "clamp(32px, 4vw, 56px)" }}
        >
          Your upcoming <span className="serif-accent">appointments</span>.
        </h1>
        <p className="mono-copy mt-4 text-ink-secondary">
          Only appointments linked to your signed-in account appear here.
        </p>
      </div>

      <div className="mt-12">
        <BookingsManager />
      </div>
    </div>
  );
}
