"use client";

import type { LetterCard } from "@/types/letter";

interface ImageCardProps {
  card: LetterCard;
}

export function ImageCard({ card }: ImageCardProps) {
  return (
    <div className="space-y-3 sm:space-y-4">
      <h2 className="font-serif text-lg sm:text-xl font-medium text-[var(--ink-charcoal)] tracking-tight leading-snug">
        {card.title}
      </h2>

      {card.imageUrl ? (
        <figure className="bg-[var(--paper-cream)] p-2 sm:p-2.5 border border-[var(--hairline)] rounded-[2px] shadow-xs">
          <div className="relative w-full aspect-[16/10] overflow-hidden bg-[#DFD6C7]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={card.imageUrl}
              alt={card.caption ?? card.title}
              className="w-full h-full object-cover"
              loading="eager"
            />
          </div>
          {card.caption ? (
            <figcaption className="font-hand text-base sm:text-lg text-[var(--ink-muted)] text-center pt-1.5 pb-0.5">
              {card.caption}
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      <p className="font-serif text-[14.5px] sm:text-[16px] leading-[1.65] text-[var(--ink-charcoal)]/90">
        {card.body}
      </p>
    </div>
  );
}
