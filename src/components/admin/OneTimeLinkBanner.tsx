"use client";

import { useState } from "react";

interface OneTimeLinkBannerProps {
  recipientName: string;
  rawToken: string;
  onDismiss: () => void;
}

export function OneTimeLinkBanner({
  recipientName,
  rawToken,
  onDismiss,
}: OneTimeLinkBannerProps) {
  const [copied, setCopied] = useState(false);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "";
  const fullUrl = `${origin}/l/${rawToken}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      role="status"
      className="rounded-[4px] border border-[var(--postal-blue)]/40 bg-[var(--paper-ivory)] paper-shadow p-4 sm:p-5 space-y-2.5"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.18em] uppercase text-[var(--postal-blue)] font-semibold">
            Private Link Ready · Copy Now
          </p>
          <p className="text-xs text-[var(--ink-charcoal)] mt-0.5">
            Unique correspondence link for <strong>{recipientName}</strong>.
            For security, this link is only displayed once.
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-charcoal)] cursor-pointer"
        >
          Dismiss
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <input
          type="text"
          readOnly
          value={fullUrl}
          aria-label="Private recipient link"
          onFocus={(e) => e.currentTarget.select()}
          className="flex-1 rounded-[3px] border border-[var(--hairline)] bg-[var(--paper-cream)] px-3 py-2 text-xs font-mono text-[var(--ink-charcoal)]"
        />
        <button
          type="button"
          onClick={handleCopy}
          className="px-4 py-2 rounded-[3px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-xs font-medium shrink-0 cursor-pointer"
        >
          {copied ? "Copied ✓" : "Copy Link"}
        </button>
      </div>
    </div>
  );
}
