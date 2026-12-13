"use client";

import { MotionConfig } from "motion/react";
import { CardStack } from "@/components/cards/CardStack";
import type { RecipientLetter } from "@/types/letter";

interface RecipientExperienceProps {
  letter: RecipientLetter;
}

export function RecipientExperience({ letter }: RecipientExperienceProps) {
  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-dvh w-full desk-surface overflow-x-hidden flex flex-col items-center justify-center px-3 py-8 sm:px-6 sm:py-12">
        <div className="paper-grain fixed inset-0 pointer-events-none" />

        <div className="relative z-10 w-full max-w-[540px] mx-auto flex flex-col items-center justify-center">
          <CardStack letter={letter} />
        </div>
      </main>
    </MotionConfig>
  );
}
