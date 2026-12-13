"use client";

import { MotionConfig } from "motion/react";
import { CardStack } from "@/components/cards/CardStack";
import { EnvelopeAnimation } from "@/components/envelope/EnvelopeAnimation";
import { useEnvelopeState } from "@/hooks/useEnvelopeState";
import type { RecipientLetter } from "@/types/letter";

interface RecipientExperienceProps {
  letter: RecipientLetter;
}

export function RecipientExperience({ letter }: RecipientExperienceProps) {
  const { phase, openEnvelope, resetEnvelope } = useEnvelopeState("sealed");

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-dvh w-full desk-surface overflow-x-hidden flex flex-col items-center justify-center px-3 py-8 sm:px-6 sm:py-12">
        {/* Ambient paper texture over desk */}
        <div className="paper-grain fixed inset-0 pointer-events-none" />

        <div className="relative z-10 w-full max-w-[600px] mx-auto flex flex-col items-center justify-center">
          <EnvelopeAnimation
            letter={letter}
            phase={phase}
            onOpen={openEnvelope}
          >
            <CardStack letter={letter} onReseal={resetEnvelope} />
          </EnvelopeAnimation>
        </div>
      </main>
    </MotionConfig>
  );
}
