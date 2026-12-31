"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { authClient } from "@/lib/auth-client";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [newPassword, setNewPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!token) {
      setError("Missing reset token. Please request a new reset link.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await authClient.resetPassword({
        newPassword,
        token,
      });
      if (result.error) {
        setError(result.error.message ?? "Could not reset password.");
        return;
      }
      setDone(true);
      window.setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md border border-hairline bg-ground-secondary/40 p-6 sm:p-8">
      {done ? (
        <div className="space-y-4">
          <p className="mono-label text-accent">Password Updated</p>
          <p className="mono-copy text-ink">
            Your password has been reset. Redirecting you to Sign In...
          </p>
          <Link
            href="/login"
            className="mono-label inline-block border border-ink bg-ink px-5 py-3 text-ground"
          >
            Go to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="new-password"
              className="mono-label block text-muted"
            >
              New Password
            </label>
            <input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="mono-copy mt-2 w-full border border-hairline bg-ground px-4 py-3 text-ink outline-none focus:border-accent"
            />
          </div>

          {error && (
            <div role="alert" className="border border-ink bg-ground px-4 py-3">
              <p className="mono-label text-accent">Error</p>
              <p className="mono-copy mt-1 text-ink">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="mono-label w-full border border-ink bg-ink px-5 py-3.5 text-ground transition-colors hover:bg-transparent hover:text-ink disabled:opacity-60"
          >
            {isLoading ? "Updating..." : "Set New Password"}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
      <div className="mx-auto max-w-md text-center">
        <p className="mono-label text-accent">Account Recovery</p>
        <h1
          className="serif-heading mt-4 font-normal leading-[1.08] text-ink"
          style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
        >
          Choose a <span className="serif-accent">new password</span>.
        </h1>
      </div>

      <div className="mt-10">
        <Suspense
          fallback={
            <p className="mono-copy text-center text-muted">Loading form...</p>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
