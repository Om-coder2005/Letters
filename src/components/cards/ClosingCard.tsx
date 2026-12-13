"use client";

import type { LetterCard } from "@/types/letter";

interface ClosingCardProps {
  card: LetterCard;
  signature: string;
  onReturnToEnvelope?: () => void;
}

export function ClosingCard({
  card,
  signature,
  onReturnToEnvelope,
}: ClosingCardProps) {
  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="space-y-1">
        <p className="text-[10px] tracking-[0.18em] uppercase text-[var(--terracotta)] font-semibold">
          Final Note
        </p>
        <h2 className="font-serif text-xl sm:text-2xl font-medium text-[var(--ink-charcoal)] tracking-tight leading-snug">
          {card.title}
        </h2>
      </div>

      <p className="font-serif text-[15px] sm:text-[17px] leading-[1.7] text-[var(--ink-charcoal)]/90">
        {card.body}
      </p>

      <div className="pt-3 border-t border-[var(--hairline)]/65 flex items-end justify-between gap-4">
        <p className="font-hand text-xl sm:text-2xl text-[var(--postal-blue)] whitespace-pre-line leading-snug">
          {signature}
        </p>

        {/* Subtle circular anniversary stamp */}
        <div
          aria-hidden="true"
          className="w-12 h-12 rounded-full border border-dashed border-[var(--terracotta)]/60 flex flex-col items-center justify-center text-center -rotate-6 shrink-0"
        >
          <span className="text-[7px] tracking-[0.14em] uppercase text-[var(--terracotta)] font-semibold">
            Year 01
          </span>
          <span className="text-[6.5px] tracking-[0.1em] uppercase text-[var(--ink-muted)]">
            P&amp;P
          </span>
        </div>
      </div>

      {onReturnToEnvelope ? (
        <div className="pt-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReturnToEnvelope();
            }}
            className="inline-flex items-center gap-2 text-xs font-medium text-[var(--postal-blue)] hover:text-[var(--postal-blue-deep)] border border-[var(--postal-blue)]/30 bg-[var(--paper-cream)]/80 hover:bg-[var(--paper-cream)] px-3.5 py-2 rounded-[3px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--postal-blue)]"
          >
            <span aria-hidden="true">↺</span>
            <span>Return to Envelope</span>
          </button>
          <span className="text-[11px] font-hand text-[var(--ink-muted)]">
            or tap card to read again
          </span>
        </div>
      ) : null}
    </div>
  );
}
