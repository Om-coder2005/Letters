"use client";

import { AnimatePresence, motion } from "motion/react";
import { Envelope } from "@/components/envelope/Envelope";
import { EMERGE_TRANSITION, PAPER_EASE } from "@/lib/animation";
import type { EnvelopePhase, RecipientLetter } from "@/types/letter";

interface EnvelopeAnimationProps {
  letter: RecipientLetter;
  phase: EnvelopePhase;
  onOpen: () => void;
  children: React.ReactNode;
}

export function EnvelopeAnimation({
  letter,
  phase,
  onOpen,
  children,
}: EnvelopeAnimationProps) {
  const showEnvelope = phase !== "reading";

  return (
    <div className="relative w-full flex flex-col items-center justify-center">
      <AnimatePresence mode="popLayout" initial={false}>
        {showEnvelope ? (
          <motion.div
            key="envelope-stage"
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: phase === "emerging" ? 0.15 : 1,
              y: phase === "emerging" ? 28 : 0,
              scale: phase === "emerging" ? 0.96 : 1,
            }}
            exit={{
              opacity: 0,
              y: 20,
              scale: 0.96,
              transition: { duration: 0.24, ease: PAPER_EASE },
            }}
            transition={EMERGE_TRANSITION}
            className="w-full flex flex-col items-center justify-center"
          >
            <Envelope letter={letter} phase={phase} onOpen={onOpen} />
          </motion.div>
        ) : (
          <motion.div
            key="reading-stage"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: 12,
              transition: { duration: 0.2, ease: PAPER_EASE },
            }}
            transition={EMERGE_TRANSITION}
            className="w-full flex flex-col items-center justify-center"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
