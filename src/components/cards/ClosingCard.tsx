import type { LetterCard } from "@/types/letter";

interface ClosingCardProps {
  card: LetterCard;
  signature: string;
}

export function ClosingCard({ card, signature }: ClosingCardProps) {
  return (
    <div className="space-y-4 sm:space-y-5">
      <h2 className="font-serif text-xl sm:text-2xl font-medium text-[var(--ink-charcoal)] tracking-tight leading-snug">
        {card.title}
      </h2>

      <p className="font-serif text-[15px] sm:text-[17px] leading-[1.7] text-[var(--ink-charcoal)]/90">
        {card.body}
      </p>

      <div className="pt-3 border-t border-[var(--hairline)]/65">
        <p className="font-hand text-xl sm:text-2xl text-[var(--postal-blue)] whitespace-pre-line leading-snug">
          {signature}
        </p>
      </div>
    </div>
  );
}
