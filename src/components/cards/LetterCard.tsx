"use client";

import { ClosingCard } from "@/components/cards/ClosingCard";
import { ImageCard } from "@/components/cards/ImageCard";
import { LetterCardFrame } from "@/components/cards/LetterCardFrame";
import { QuoteCard } from "@/components/cards/QuoteCard";
import { TextCard } from "@/components/cards/TextCard";
import type { LetterCard as LetterCardModel } from "@/types/letter";

interface LetterCardProps {
  card: LetterCardModel;
  totalCards: number;
  collectionTitle: string;
  salutation: string;
  signature: string;
  isFirstCard?: boolean;
  onReturnToEnvelope?: () => void;
  className?: string;
}

export function LetterCard({
  card,
  totalCards,
  collectionTitle,
  salutation,
  signature,
  isFirstCard = false,
  onReturnToEnvelope,
  className = "",
}: LetterCardProps) {
  return (
    <LetterCardFrame
      cardNumber={card.orderIndex + 1}
      totalCards={totalCards}
      collectionTitle={collectionTitle}
      className={className}
    >
      {card.isClosing ? (
        <ClosingCard
          card={card}
          signature={signature}
          onReturnToEnvelope={onReturnToEnvelope}
        />
      ) : card.type === "image" ? (
        <ImageCard card={card} />
      ) : card.type === "quote" ? (
        <QuoteCard card={card} />
      ) : (
        <TextCard
          card={card}
          salutation={isFirstCard ? salutation : undefined}
        />
      )}
    </LetterCardFrame>
  );
}
