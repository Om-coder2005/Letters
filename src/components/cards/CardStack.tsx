"use client";

import { useCallback, useState } from "react";
import { motion } from "motion/react";
import { LetterCard } from "@/components/cards/LetterCard";
import { ExportStudioModal } from "@/components/export/ExportStudioModal";
import { useCircularCardQueue } from "@/hooks/useCircularCardQueue";
import { CARD_SPRING } from "@/lib/animation";
import type { RecipientLetter } from "@/types/letter";

interface CardStackProps {
  letter: RecipientLetter;
  onReseal?: () => void;
}

const STACK_OFFSETS = [
  { x: 0, y: 0, rotate: 0, bg: "bg-[var(--paper-ivory)]" },
  { x: 4, y: 10, rotate: 1.4, bg: "bg-[#F6F0E5]" },
  { x: -4, y: 19, rotate: -1.2, bg: "bg-[#F1E9DC]" },
  { x: 2, y: 27, rotate: 0.8, bg: "bg-[#ECE3D4]" },
] as const;

export function CardStack({ letter, onReseal }: CardStackProps) {
  const [showExportStudio, setShowExportStudio] = useState(false);
  const {
    orderedCards,
    activeCard,
    activeIndex,
    totalCards,
    uniqueReadCount,
    canGoPrevious,
    advance,
    goPrevious,
  } = useCircularCardQueue(letter.cards);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowRight" || event.key === " ") {
        event.preventDefault();
        advance();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrevious();
      }
    },
    [advance, goPrevious]
  );

  if (totalCards === 0 || !activeCard) {
    return null;
  }

  return (
    <div
      className="w-full max-w-[490px] mx-auto px-3 sm:px-0 flex flex-col items-center"
      onKeyDown={handleKeyDown}
    >
      {/* Top Bar: Recipient Context & Bounded Reading Progress */}
      <div className="w-full flex items-center justify-between mb-4 sm:mb-5 px-1">
        <div>
          <p className="text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-[var(--postal-blue)] font-semibold">
            For {letter.recipientName}
          </p>
          <p
            aria-live="polite"
            className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums"
          >
            Card {activeIndex + 1} of {totalCards} ·{" "}
            <span className="text-[var(--ink-muted)]/85">
              {uniqueReadCount} of {totalCards} read
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowExportStudio(true)}
            className="text-[11px] tracking-[0.12em] uppercase text-[var(--postal-blue)] hover:bg-[var(--paper-cream)] border border-[var(--postal-blue)]/35 bg-[var(--paper-ivory)] px-2.5 py-1.5 rounded-[3px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--postal-blue)]"
          >
            Save / Share
          </button>

          {onReseal ? (
            <button
              type="button"
              onClick={onReseal}
              className="text-[11px] tracking-[0.12em] uppercase text-[var(--ink-muted)] hover:text-[var(--postal-blue)] border border-[var(--hairline)] bg-[var(--paper-ivory)]/85 px-2.5 py-1.5 rounded-[3px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--postal-blue)]"
            >
              Close Envelope
            </button>
          ) : null}
        </div>
      </div>

      {/* Circular Card Stack Stage */}
      <div className="relative w-full pb-10 sm:pb-12">
        {/* Render back-to-front so active card (stackPosition === 0) sits cleanly on top */}
        {[...orderedCards].reverse().map((card) => {
          const stackPosition = orderedCards.findIndex((c) => c.id === card.id);
          const isFront = stackPosition === 0;
          const visibleDepth = Math.min(stackPosition, 3);
          const offset = STACK_OFFSETS[visibleDepth] ?? STACK_OFFSETS[3];

          return (
            <motion.div
              key={card.id}
              layout
              initial={false}
              animate={{
                x: isFront ? 0 : offset.x,
                y: isFront ? 0 : offset.y,
                scale: isFront ? 1 : 1 - visibleDepth * 0.025,
                rotate: isFront ? 0 : offset.rotate,
                opacity: stackPosition > 3 ? 0 : 1,
              }}
              whileHover={isFront ? { y: -4 } : undefined}
              whileTap={isFront ? { scale: 0.99 } : undefined}
              transition={CARD_SPRING}
              style={{
                zIndex: totalCards - stackPosition,
                transformOrigin: "center bottom",
              }}
              onClick={isFront ? advance : undefined}
              role={isFront ? "button" : undefined}
              tabIndex={isFront ? 0 : -1}
              aria-hidden={!isFront}
              aria-label={
                isFront
                  ? `${card.title}. Card ${card.orderIndex + 1} of ${totalCards}. Click or press Space to move to the next card.`
                  : undefined
              }
              className={
                isFront
                  ? "relative w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--postal-blue)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper-desk)] rounded-[4px]"
                  : "absolute inset-0 w-full pointer-events-none select-none"
              }
            >
              {isFront ? (
                <LetterCard
                  card={card}
                  totalCards={totalCards}
                  collectionTitle={letter.collectionTitle}
                  salutation={letter.salutation}
                  signature={letter.signature}
                  isFirstCard={card.orderIndex === 0}
                  onReturnToEnvelope={onReseal}
                  className="min-h-[420px] sm:min-h-[465px] shadow-[0_14px_34px_-8px_rgba(35,32,29,0.18),0_2px_6px_rgba(35,32,29,0.08)]"
                />
              ) : (
                /* Background card: physical paper edge only, no overlapping text or controls */
                <div
                  className={`w-full h-full rounded-[4px] ${offset.bg} border border-[#D8CCB9] shadow-[0_6px_16px_-4px_rgba(35,32,29,0.12)] overflow-hidden`}
                >
                  <div className="paper-grain absolute inset-0 pointer-events-none" />
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Navigation Controls & Dot Indicator */}
      <div className="relative z-20 w-full flex items-center justify-between gap-3 mt-2 px-1">
        <button
          type="button"
          onClick={goPrevious}
          disabled={!canGoPrevious}
          aria-label="Previous card"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[3px] border border-[var(--hairline)] bg-[var(--paper-ivory)] text-xs font-medium text-[var(--ink-charcoal)] hover:border-[var(--postal-blue)]/50 hover:text-[var(--postal-blue)] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--postal-blue)]"
        >
          <span aria-hidden="true">←</span>
          <span>Previous</span>
        </button>

        {/* Card position pips */}
        <div aria-hidden="true" className="flex items-center gap-1.5">
          {letter.cards.map((card, idx) => (
            <span
              key={card.id}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                idx === activeIndex
                  ? "w-5 bg-[var(--terracotta)]"
                  : "w-1.5 bg-[var(--postal-blue)]/30"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={advance}
          aria-label="Next card"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[3px] border border-[var(--postal-blue)]/30 bg-[var(--postal-blue)] text-xs font-medium text-[var(--paper-ivory)] hover:bg-[var(--postal-blue-deep)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--postal-blue)] focus-visible:ring-offset-2"
        >
          <span>Next Card</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <p className="hidden sm:block text-[11px] text-[var(--ink-muted)] mt-4 text-center">
        Click the front card or use ← / → arrow keys to cycle through the letter
      </p>

      {showExportStudio ? (
        <ExportStudioModal
          letter={letter}
          initialCardId={activeCard.id}
          onClose={() => setShowExportStudio(false)}
        />
      ) : null}
    </div>
  );
}
