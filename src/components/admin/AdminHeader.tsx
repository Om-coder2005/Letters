"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface AdminHeaderProps {
  breadcrumbs?: Array<{ label: string; href?: string }>;
  userEmail?: string | null;
}

export function AdminHeader({ breadcrumbs = [], userEmail }: AdminHeaderProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--hairline)] bg-[var(--paper-ivory)]/95 backdrop-blur-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/admin"
            className="flex items-center gap-2.5 text-[var(--ink-charcoal)] hover:text-[var(--postal-blue)] transition-colors shrink-0"
          >
            <span className="w-7 h-7 rounded-full bg-[var(--terracotta)] text-[var(--paper-ivory)] font-serif text-xs font-semibold flex items-center justify-center">
              P&amp;P
            </span>
            <span className="font-serif text-lg font-medium tracking-tight hidden sm:inline">
              Correspondence Desk
            </span>
          </Link>

          {breadcrumbs.length > 0 ? (
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs text-[var(--ink-muted)] truncate"
            >
              {breadcrumbs.map((crumb, idx) => (
                <span key={idx} className="flex items-center gap-2 truncate">
                  <span aria-hidden="true">/</span>
                  {crumb.href ? (
                    <Link
                      href={crumb.href}
                      className="hover:text-[var(--postal-blue)] transition-colors truncate"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-[var(--ink-charcoal)] font-medium truncate">
                      {crumb.label}
                    </span>
                  )}
                </span>
              ))}
            </nav>
          ) : null}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/l/demo"
            target="_blank"
            className="text-xs text-[var(--postal-blue)] hover:underline hidden sm:inline"
          >
            View Prototype ↗
          </Link>
          {userEmail ? (
            <span className="text-xs text-[var(--ink-muted)] hidden md:inline">
              {userEmail}
            </span>
          ) : null}
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="px-3 py-1.5 rounded-[3px] border border-[var(--hairline)] bg-[var(--paper-cream)] text-xs font-medium text-[var(--ink-charcoal)] hover:border-[var(--postal-blue)]/40 hover:text-[var(--postal-blue)] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {signingOut ? "Signing out…" : "Sign Out"}
          </button>
        </div>
      </div>
    </header>
  );
}
