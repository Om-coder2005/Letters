"use client";

import type { LetterCard } from "@/types/letter";

interface QuoteCardProps {
  card: LetterCard;
}

export function QuoteCard({ card }: QuoteCardProps) {
  return (
    <div className="py-3 sm:py-5 text-center space-y-4">
      <div
        aria-hidden="true"
        className="font-serif text-4xl sm:text-5xl text-[var(--terracotta)]/75 leading-none select-none"
      >
        “
      </div>

      <blockquote className="font-serif italic text-xl sm:text-[24px] leading-[1.55] text-[var(--ink-charcoal)] px-1 sm:px-3">
        {card.body}
      </blockquote>

      <div className="w-10 h-px bg-[var(--postal-blue)]/35 mx-auto" />

      {card.caption ? (
        <p className="font-hand text-lg sm:text-xl text-[var(--postal-blue)]">
          — {card.caption}
        </p>
      ) : null}
    </div>
  );
}
