"use client";

import type { ReactNode } from "react";

interface LetterCardFrameProps {
  cardNumber: number;
  totalCards: number;
  collectionTitle: string;
  children: ReactNode;
  className?: string;
}

export function LetterCardFrame({
  cardNumber,
  totalCards,
  collectionTitle,
  children,
  className = "",
}: LetterCardFrameProps) {
  const formattedNumber = String(cardNumber).padStart(2, "0");
  const formattedTotal = String(totalCards).padStart(2, "0");

  return (
    <article
      className={`relative w-full rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] paper-shadow overflow-hidden flex flex-col justify-between p-5 sm:p-8 ${className}`}
    >
      {/* Subtle paper grain overlay */}
      <div className="paper-grain absolute inset-0 pointer-events-none" />

      {/* Inner hairline stationery border */}
      <div
        aria-hidden="true"
        className="absolute inset-2.5 sm:inset-3 border border-[var(--hairline)]/65 pointer-events-none rounded-[2px]"
      />

      {/* Top stationery header */}
      <header className="relative z-10 flex items-center justify-between border-b border-[var(--hairline)]/80 pb-2.5 mb-4">
        <span className="text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-[var(--postal-blue)] font-medium">
          PivotNPress · {collectionTitle}
        </span>
        <span className="font-hand text-sm sm:text-base text-[var(--ink-muted)] tabular-nums whitespace-nowrap shrink-0 ml-2">
          {formattedNumber} / {formattedTotal}
        </span>
      </header>

      {/* Card body content */}
      <div className="relative z-10 flex-1 flex flex-col justify-center">
        {children}
      </div>

      {/* Subtle correspondence footer */}
      <footer className="relative z-10 flex items-center justify-between border-t border-[var(--hairline)]/70 pt-2.5 mt-5 text-[10px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
        <span>First Anniversary</span>
        <span className="text-[var(--terracotta)]">Tap card to continue →</span>
      </footer>
    </article>
  );
}
