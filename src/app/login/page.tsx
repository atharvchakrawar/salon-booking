import { AuthForm } from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
      <div className="mx-auto max-w-md text-center">
        <p className="mono-label text-accent">Account Access</p>
        <h1
          className="serif-heading mt-4 font-normal leading-[1.08] text-ink"
          style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
        >
          Enter the <span className="serif-accent">studio ledger</span>.
        </h1>
        <p className="mono-copy mt-3 text-ink-secondary">
          Sign in or create a customer account. Passwords are hashed and
          sessions use signed HttpOnly cookies.
        </p>
      </div>

      <div className="mt-10">
        <AuthForm />
      </div>
    </div>
  );
}
