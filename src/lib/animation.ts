export const ENVELOPE_TIMINGS = {
  unsealingMs: 320,
  flapOpenMs: 520,
  emergingMs: 560,
  reducedTransitionMs: 180,
} as const;

export const PAPER_EASE = [0.22, 1, 0.36, 1] as const;

export const CARD_SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 26,
  mass: 0.9,
};

export const FLAP_TRANSITION = {
  duration: ENVELOPE_TIMINGS.flapOpenMs / 1000,
  ease: PAPER_EASE,
};

export const EMERGE_TRANSITION = {
  duration: ENVELOPE_TIMINGS.emergingMs / 1000,
  ease: PAPER_EASE,
};
