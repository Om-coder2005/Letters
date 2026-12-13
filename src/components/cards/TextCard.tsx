"use client";

import type { LetterCard } from "@/types/letter";

interface TextCardProps {
  card: LetterCard;
  salutation?: string;
}

export function TextCard({ card, salutation }: TextCardProps) {
  return (
    <div className="space-y-3 sm:space-y-4">
      {salutation ? (
        <p className="font-hand text-2xl sm:text-[26px] text-[var(--postal-blue)] leading-none">
          {salutation}
        </p>
      ) : null}

      <h2 className="font-serif text-xl sm:text-2xl font-medium text-[var(--ink-charcoal)] tracking-tight leading-snug">
        {card.title}
      </h2>

      <p className="font-serif text-[15px] sm:text-[17px] leading-[1.7] text-[var(--ink-charcoal)]/90 whitespace-pre-line break-words">
        {card.body}
      </p>

      {card.caption ? (
        <p className="font-hand text-base sm:text-lg text-[var(--ink-muted)] pt-1">
          {card.caption}
        </p>
      ) : null}
    </div>
  );
}
