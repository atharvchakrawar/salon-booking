"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient, signIn, signUp } from "@/lib/auth-client";

type AuthMode = "signin" | "signup" | "forgot";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (mode === "signup" && name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    if (!email.includes("@") || !email.includes(".")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (mode !== "forgot" && password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setIsLoading(true);
    try {
      if (mode === "signin") {
        const result = await signIn.email({
          email: email.trim(),
          password,
        });
        if (result.error) {
          setError(result.error.message ?? "Invalid email or password.");
          return;
        }
        router.push("/bookings");
        router.refresh();
        return;
      }

      if (mode === "signup") {
        const result = await signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim() || undefined,
        });
        if (result.error) {
          setError(result.error.message ?? "Could not create account.");
          return;
        }
        router.push("/bookings");
        router.refresh();
        return;
      }

      // Forgot password
      const result = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: "/reset-password",
      });
      if (result.error) {
        setError(result.error.message ?? "Could not start password reset.");
        return;
      }
      setSuccess(
        "If an account exists for that email, a reset link was printed in your server terminal (Phase 7 sends real emails)."
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    setSuccess("");
    setIsLoading(true);
    try {
      const result = await signIn.social({
        provider: "google",
        callbackURL: "/bookings",
      });
      if (result?.error) {
        setError(result.error.message ?? "Google sign-in failed.");
        setIsLoading(false);
      }
    } catch {
      setError("Could not start Google sign-in.");
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md border border-hairline bg-ground-secondary/40 p-6 sm:p-8">
      {/* Tabs using aria-pressed */}
      <div className="grid grid-cols-2 border-b border-hairline pb-4" role="group">
        <button
          type="button"
          aria-pressed={mode === "signin"}
          onClick={() => switchMode("signin")}
          className={`mono-label border py-2.5 transition-colors ${
            mode === "signin"
              ? "border-accent bg-ground text-ink"
              : "border-transparent text-muted hover:text-ink"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          aria-pressed={mode === "signup"}
          onClick={() => switchMode("signup")}
          className={`mono-label border py-2.5 transition-colors ${
            mode === "signup"
              ? "border-accent bg-ground text-ink"
              : "border-transparent text-muted hover:text-ink"
          }`}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        {mode === "signup" && (
          <>
            <div>
              <label htmlFor="auth-name" className="mono-label block text-muted">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Priya Nair"
                className="mono-copy mt-2 w-full border border-hairline bg-ground px-4 py-3 text-ink outline-none focus:border-accent"
              />
            </div>

            <div>
              <label
                htmlFor="auth-phone"
                className="mono-label block text-muted"
              >
                Phone (Optional)
              </label>
              <input
                id="auth-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="mono-copy mt-2 w-full border border-hairline bg-ground px-4 py-3 text-ink outline-none focus:border-accent"
              />
            </div>
          </>
        )}

        <div>
          <label htmlFor="auth-email" className="mono-label block text-muted">
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mono-copy mt-2 w-full border border-hairline bg-ground px-4 py-3 text-ink outline-none focus:border-accent"
          />
        </div>

        {mode !== "forgot" && (
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="auth-password"
                className="mono-label block text-muted"
              >
                Password
              </label>
              {mode === "signin" && (
                <button
                  type="button"
                  onClick={() => switchMode("forgot")}
                  className="mono-label text-accent hover:underline"
                >
                  Forgot?
                </button>
              )}
            </div>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="mono-copy mt-2 w-full border border-hairline bg-ground px-4 py-3 text-ink outline-none focus:border-accent"
            />
          </div>
        )}

        {error && (
          <div role="alert" className="border border-ink bg-ground px-4 py-3">
            <p className="mono-label text-accent">Error</p>
            <p className="mono-copy mt-1 text-ink">{error}</p>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="border border-accent bg-ground px-4 py-3"
          >
            <p className="mono-label text-accent">Sent</p>
            <p className="mono-copy mt-1 text-ink">{success}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="mono-label w-full border border-ink bg-ink px-5 py-3.5 text-ground transition-colors hover:bg-transparent hover:text-ink disabled:cursor-wait disabled:opacity-60"
        >
          {isLoading
            ? "Please wait..."
            : mode === "signin"
              ? "Sign In"
              : mode === "signup"
                ? "Create Account"
                : "Send Reset Link"}
        </button>

        {mode === "forgot" && (
          <button
            type="button"
            onClick={() => switchMode("signin")}
            className="mono-label block w-full text-center text-muted hover:text-ink"
          >
            ← Back to Sign In
          </button>
        )}
      </form>

      {mode !== "forgot" && (
        <div className="mt-6">
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-hairline" />
            <span className="mono-label text-muted">Or</span>
            <span className="h-px flex-1 bg-hairline" />
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={handleGoogleSignIn}
            className="mono-label mt-5 w-full border border-hairline bg-ground px-5 py-3 text-ink transition-colors hover:border-ink disabled:opacity-60"
          >
            Continue with Google
          </button>
        </div>
      )}
    </div>
  );
}
