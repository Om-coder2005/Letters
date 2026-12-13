"use client";

import { useCallback, useMemo, useState } from "react";
import type { LetterCard } from "@/types/letter";

export interface UseCircularCardQueueReturn {
  orderedCards: LetterCard[];
  activeCard: LetterCard | null;
  activeIndex: number;
  totalCards: number;
  /** Number of unique cards viewed so far (capped at totalCards). */
  uniqueReadCount: number;
  /** Indices of unique cards viewed so far. */
  uniqueCardsRead: number[];
  /** Navigation history stack for Previous-card restoration. */
  history: number[];
  /** Total forward circular advances performed. */
  rotationCount: number;
  canGoPrevious: boolean;
  advance: () => void;
  goPrevious: () => void;
  resetQueue: () => void;
}

interface QueueState {
  activeIndex: number;
  uniqueCardsRead: number[];
  history: number[];
  rotationCount: number;
}

function createInitialState(totalCards: number): QueueState {
  return {
    activeIndex: 0,
    uniqueCardsRead: totalCards > 0 ? [0] : [],
    history: totalCards > 0 ? [0] : [],
    rotationCount: 0,
  };
}

/**
 * Pure circular-queue state for stacked letter cards.
 * Keeps current front card, unique cards read, navigation history,
 * and circular rotation count cleanly separated.
 */
export function useCircularCardQueue(
  cards: LetterCard[]
): UseCircularCardQueueReturn {
  const sortedCards = useMemo(
    () => [...cards].sort((a, b) => a.orderIndex - b.orderIndex),
    [cards]
  );

  const totalCards = sortedCards.length;
  const [state, setState] = useState<QueueState>(() =>
    createInitialState(totalCards)
  );

  const orderedCards = useMemo(() => {
    if (totalCards === 0) return [];
    const safeIndex = state.activeIndex % totalCards;
    return [
      ...sortedCards.slice(safeIndex),
      ...sortedCards.slice(0, safeIndex),
    ];
  }, [state.activeIndex, sortedCards, totalCards]);

  const advance = useCallback(() => {
    if (totalCards <= 1) return;
    setState((prev) => {
      const nextIndex = (prev.activeIndex + 1) % totalCards;
      const hasRead = prev.uniqueCardsRead.includes(nextIndex);
      return {
        activeIndex: nextIndex,
        uniqueCardsRead: hasRead
          ? prev.uniqueCardsRead
          : [...prev.uniqueCardsRead, nextIndex],
        history: [...prev.history, nextIndex],
        rotationCount: prev.rotationCount + 1,
      };
    });
  }, [totalCards]);

  const goPrevious = useCallback(() => {
    if (totalCards <= 1) return;
    setState((prev) => {
      if (prev.history.length > 1) {
        const nextHistory = prev.history.slice(0, -1);
        const restoredIndex = nextHistory[nextHistory.length - 1];
        return {
          ...prev,
          activeIndex: restoredIndex,
          history: nextHistory,
        };
      }
      return prev;
    });
  }, [totalCards]);

  const resetQueue = useCallback(() => {
    setState(createInitialState(totalCards));
  }, [totalCards]);

  return {
    orderedCards,
    activeCard: orderedCards[0] ?? null,
    activeIndex: state.activeIndex,
    totalCards,
    uniqueReadCount: Math.min(state.uniqueCardsRead.length, totalCards),
    uniqueCardsRead: state.uniqueCardsRead,
    history: state.history,
    rotationCount: state.rotationCount,
    canGoPrevious: totalCards > 1 && state.history.length > 1,
    advance,
    goPrevious,
    resetQueue,
  };
}
