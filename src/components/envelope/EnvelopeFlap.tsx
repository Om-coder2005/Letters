"use client";

import { motion } from "motion/react";
import { FLAP_TRANSITION } from "@/lib/animation";

interface EnvelopeFlapProps {
  isOpen: boolean;
}

export function EnvelopeFlap({ isOpen }: EnvelopeFlapProps) {
  return (
    <motion.div
      initial={false}
      animate={{
        rotateX: isOpen ? -175 : 0,
      }}
      transition={FLAP_TRANSITION}
      style={{
        transformOrigin: "top center",
        transformStyle: "preserve-3d",
      }}
      className="absolute inset-x-0 top-0 h-[56%] z-20 pointer-events-none"
    >
      {/* Front outer flap */}
      <div
        style={{ backfaceVisibility: "hidden" }}
        className="absolute inset-0"
      >
        <svg
          viewBox="0 0 400 160"
          preserveAspectRatio="none"
          className="w-full h-full drop-shadow-[0_4px_8px_rgba(35,32,29,0.12)]"
        >
          <polygon
            points="0,0 400,0 200,152"
            fill="#F6F0E6"
            stroke="#DFD4C3"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Inner flap lining visible when opened */}
      <div
        style={{
          backfaceVisibility: "hidden",
          transform: "rotateX(180deg)",
        }}
        className="absolute inset-0"
      >
        <svg
          viewBox="0 0 400 160"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          <polygon
            points="0,0 400,0 200,152"
            fill="#EBE2D4"
            stroke="#D9CEBC"
            strokeWidth="1.5"
          />
          <polygon
            points="24,10 376,10 200,136"
            fill="none"
            stroke="#3B5875"
            strokeOpacity="0.16"
            strokeWidth="1"
          />
        </svg>
      </div>
    </motion.div>
  );
}
