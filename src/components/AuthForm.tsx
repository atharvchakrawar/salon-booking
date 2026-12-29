"use client";

import { useState } from "react";

type AuthMode = "signin" | "signup";

export function AuthForm() {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [name, setName] = useState("");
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

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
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
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      setSuccess(
        mode === "signin"
          ? "Preview only: real Better Auth login sessions connect in Phase 4."
          : "Preview only: real account creation and password hashing connect in Phase 4."
      );
    }, 700);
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

        <div>
          <label
            htmlFor="auth-password"
            className="mono-label block text-muted"
          >
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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

        {success && (
          <div
            role="status"
            className="border border-accent bg-ground px-4 py-3"
          >
            <p className="mono-label text-accent">Phase 1 Preview</p>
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
              : "Create Account"}
        </button>
      </form>
    </div>
  );
}
