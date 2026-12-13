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
}

const STACK_OFFSETS = [
  { x: 0, y: 0, rotate: 0, bg: "bg-[var(--paper-ivory)]" },
  { x: 4, y: 10, rotate: 1.2, bg: "bg-[#F6F0E5]" },
  { x: -4, y: 18, rotate: -1, bg: "bg-[#F1E9DC]" },
  { x: 2, y: 25, rotate: 0.7, bg: "bg-[#ECE3D4]" },
] as const;

export function CardStack({ letter }: CardStackProps) {
  const [showExportStudio, setShowExportStudio] = useState(false);
  const {
    orderedCards,
    activeCard,
    activeIndex,
    totalCards,
    canGoPrevious,
    advance,
    goPrevious,
  } = useCircularCardQueue(letter.cards);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (totalCards <= 1) return;
      if (event.key === "ArrowRight" || event.key === " ") {
        event.preventDefault();
        advance();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrevious();
      }
    },
    [advance, goPrevious, totalCards]
  );

  if (totalCards === 0 || !activeCard) {
    return null;
  }

  return (
    <div
      className="w-full max-w-[490px] mx-auto px-3 sm:px-0 flex flex-col items-center"
      onKeyDown={handleKeyDown}
    >
      {/* Top Bar: Friendly Greeting & Share Story CTA */}
      <div className="w-full flex items-center justify-between mb-4 sm:mb-5 px-1 gap-3">
        <div>
          <p className="text-[11px] tracking-[0.16em] uppercase text-[var(--postal-blue)] font-semibold">
            PivotNPress · Year One
          </p>
          <h1 className="font-hand text-2xl sm:text-[28px] text-[var(--ink-charcoal)] leading-tight mt-0.5">
            Personal notes for {letter.recipientName}
          </h1>
          {totalCards > 1 ? (
            <p
              aria-live="polite"
              className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums"
            >
              Note {activeIndex + 1} of {totalCards}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setShowExportStudio(true)}
          className="text-xs font-medium text-[var(--paper-ivory)] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] px-3.5 py-2 rounded-[4px] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--postal-blue)]"
        >
          Share Story
        </button>
      </div>

      {/* Note Stack Stage */}
      <div
        className={`relative w-full ${totalCards > 1 ? "pb-10 sm:pb-12" : "pb-4"}`}
      >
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
              whileHover={isFront && totalCards > 1 ? { y: -3 } : undefined}
              whileTap={isFront && totalCards > 1 ? { scale: 0.99 } : undefined}
              transition={CARD_SPRING}
              style={{
                zIndex: totalCards - stackPosition,
                transformOrigin: "center bottom",
              }}
              onClick={isFront && totalCards > 1 ? advance : undefined}
              role={isFront && totalCards > 1 ? "button" : undefined}
              tabIndex={isFront && totalCards > 1 ? 0 : -1}
              aria-hidden={!isFront}
              aria-label={
                isFront && totalCards > 1
                  ? `${card.title}. Note ${card.orderIndex + 1} of ${totalCards}. Tap or press Space for the next note.`
                  : undefined
              }
              className={
                isFront
                  ? `relative w-full rounded-[6px] ${totalCards > 1 ? "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--postal-blue)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper-desk)]" : ""}`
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
                  className="min-h-[380px] sm:min-h-[420px] shadow-[0_14px_34px_-8px_rgba(35,32,29,0.16),0_2px_6px_rgba(35,32,29,0.06)]"
                />
              ) : (
                <div
                  className={`w-full h-full rounded-[6px] ${offset.bg} border border-[#D8CCB9] shadow-[0_6px_16px_-4px_rgba(35,32,29,0.1)] overflow-hidden`}
                >
                  <div className="paper-grain absolute inset-0 pointer-events-none" />
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Navigation Controls (only shown when recipient has multiple notes) */}
      {totalCards > 1 ? (
        <>
          <div className="relative z-20 w-full flex items-center justify-between gap-3 mt-2 px-1">
            <button
              type="button"
              onClick={goPrevious}
              disabled={!canGoPrevious}
              aria-label="Previous note"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] border border-[var(--hairline)] bg-[var(--paper-ivory)] text-xs font-medium text-[var(--ink-charcoal)] hover:border-[var(--postal-blue)]/50 hover:text-[var(--postal-blue)] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <span aria-hidden="true">←</span>
              <span>Previous</span>
            </button>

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
              aria-label="Next note"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] border border-[var(--postal-blue)]/30 bg-[var(--postal-blue)] text-xs font-medium text-[var(--paper-ivory)] hover:bg-[var(--postal-blue-deep)] transition-colors cursor-pointer"
            >
              <span>Next Note</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <p className="hidden sm:block text-[11px] text-[var(--ink-muted)] mt-4 text-center">
            Tap the note or use ← / → arrow keys to read through
          </p>
        </>
      ) : null}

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
