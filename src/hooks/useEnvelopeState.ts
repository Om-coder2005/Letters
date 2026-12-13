"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ENVELOPE_TIMINGS } from "@/lib/animation";
import type { EnvelopePhase } from "@/types/letter";

export interface UseEnvelopeStateReturn {
  phase: EnvelopePhase;
  isSealed: boolean;
  isOpening: boolean;
  isReading: boolean;
  openEnvelope: () => void;
  resetEnvelope: () => void;
}

export function useEnvelopeState(
  initialPhase: EnvelopePhase = "sealed"
): UseEnvelopeStateReturn {
  const [phase, setPhase] = useState<EnvelopePhase>(initialPhase);
  const prefersReducedMotion = useReducedMotion();
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    for (const timer of timersRef.current) {
      clearTimeout(timer);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const openEnvelope = useCallback(() => {
    if (phase !== "sealed") {
      return;
    }

    clearTimers();

    if (prefersReducedMotion) {
      setPhase("unsealing");
      const t = setTimeout(() => {
        setPhase("reading");
      }, ENVELOPE_TIMINGS.reducedTransitionMs);
      timersRef.current.push(t);
      return;
    }

    setPhase("unsealing");

    const flapTimer = setTimeout(() => {
      setPhase("flap_open");
    }, ENVELOPE_TIMINGS.unsealingMs);

    const emergeTimer = setTimeout(() => {
      setPhase("emerging");
    }, ENVELOPE_TIMINGS.unsealingMs + ENVELOPE_TIMINGS.flapOpenMs);

    const readTimer = setTimeout(() => {
      setPhase("reading");
    }, ENVELOPE_TIMINGS.unsealingMs + ENVELOPE_TIMINGS.flapOpenMs + ENVELOPE_TIMINGS.emergingMs);

    timersRef.current.push(flapTimer, emergeTimer, readTimer);
  }, [clearTimers, phase, prefersReducedMotion]);

  const resetEnvelope = useCallback(() => {
    clearTimers();
    setPhase("sealed");
  }, [clearTimers]);

  return {
    phase,
    isSealed: phase === "sealed",
    isOpening:
      phase === "unsealing" || phase === "flap_open" || phase === "emerging",
    isReading: phase === "reading",
    openEnvelope,
    resetEnvelope,
  };
}
