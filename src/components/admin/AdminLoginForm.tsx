"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface AdminLoginFormProps {
  supabaseConfigured: boolean;
}

export function AdminLoginForm({ supabaseConfigured }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to sign in.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-dvh w-full desk-surface flex items-center justify-center px-4 py-12">
      <div className="paper-grain fixed inset-0 pointer-events-none" />

      <div className="relative z-10 w-full max-w-[400px] rounded-[6px] bg-[var(--paper-ivory)] border border-[var(--hairline)] paper-shadow p-7 sm:p-9 space-y-6">
        <div>
          <p className="text-[11px] tracking-[0.18em] uppercase text-[var(--postal-blue)] font-semibold">
            PivotNPress · Year One
          </p>
          <h1 className="font-serif text-2xl font-medium text-[var(--ink-charcoal)] mt-1">
            Creator Sign In
          </h1>
          <p className="text-xs text-[var(--ink-muted)] mt-1">
            Sign in to write and share personal anniversary notes.
          </p>
        </div>

        {!supabaseConfigured ? (
          <div className="rounded-[4px] border border-[var(--terracotta)]/40 bg-[var(--terracotta)]/10 p-3.5 text-xs text-[var(--ink-charcoal)] space-y-1">
            <p className="font-semibold text-[var(--terracotta-deep)]">
              Supabase Not Configured
            </p>
            <p className="text-[var(--ink-muted)] leading-relaxed">
              Copy <code>.env.example</code> to <code>.env.local</code> and
              configure your Supabase credentials before signing in.
            </p>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="rounded-[4px] border border-[var(--terracotta)]/50 bg-[var(--terracotta)]/10 px-3.5 py-2.5 text-xs text-[var(--terracotta-deep)]"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-medium text-[var(--ink-charcoal)] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@pivotnpress.com"
              className="w-full rounded-[4px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm text-[var(--ink-charcoal)] focus:border-[var(--postal-blue)] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-[var(--ink-charcoal)] mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              minLength={8}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-[4px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm text-[var(--ink-charcoal)] focus:border-[var(--postal-blue)] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !supabaseConfigured}
            className="w-full py-2.5 px-4 rounded-[4px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Signing in…" : "Continue"}
          </button>
        </form>
      </div>
    </main>
  );
}
