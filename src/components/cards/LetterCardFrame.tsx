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
      className={`relative w-full rounded-[6px] bg-[var(--paper-ivory)] border border-[var(--hairline)] paper-shadow overflow-hidden flex flex-col justify-between p-6 sm:p-8 ${className}`}
    >
      <div className="paper-grain absolute inset-0 pointer-events-none" />

      <header className="relative z-10 flex items-center justify-between border-b border-[var(--hairline)]/80 pb-3 mb-5">
        <span className="text-[11px] tracking-[0.16em] uppercase text-[var(--postal-blue)] font-medium">
          {collectionTitle}
        </span>
        {totalCards > 1 ? (
          <span className="font-hand text-base text-[var(--ink-muted)] tabular-nums whitespace-nowrap shrink-0 ml-2">
            {formattedNumber} / {formattedTotal}
          </span>
        ) : null}
      </header>

      <div className="relative z-10 flex-1 flex flex-col justify-center">
        {children}
      </div>

      <footer className="relative z-10 flex items-center justify-between border-t border-[var(--hairline)]/70 pt-3 mt-6 text-[11px] text-[var(--ink-muted)]">
        <span className="font-hand text-base text-[var(--postal-blue)]">
          — PivotNPress
        </span>
        {totalCards > 1 ? (
          <span className="text-[var(--terracotta)]">Tap for next →</span>
        ) : null}
      </footer>
    </article>
  );
}
