"use client";

import { motion } from "motion/react";
import { EnvelopeFlap } from "@/components/envelope/EnvelopeFlap";
import { PostalStamp } from "@/components/postal/PostalStamp";
import { Postmark } from "@/components/postal/Postmark";
import { EMERGE_TRANSITION, ENVELOPE_TIMINGS } from "@/lib/animation";
import type { EnvelopePhase, RecipientLetter } from "@/types/letter";

interface EnvelopeProps {
  letter: RecipientLetter;
  phase: EnvelopePhase;
  onOpen: () => void;
}

export function Envelope({ letter, phase, onOpen }: EnvelopeProps) {
  const isFlapOpen =
    phase === "flap_open" || phase === "emerging" || phase === "reading";
  const isUnsealing = phase !== "sealed";
  const isEmerging = phase === "emerging";

  return (
    <div className="w-full max-w-[440px] sm:max-w-[520px] md:max-w-[540px] mx-auto px-2 sm:px-0">
      {/* Editorial header above envelope */}
      <motion.div
        initial={false}
        animate={{ opacity: phase === "sealed" ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="text-center mb-6 sm:mb-8"
      >
        <p className="text-[11px] sm:text-xs tracking-[0.22em] uppercase text-[var(--postal-blue)] font-medium">
          PivotNPress · {letter.collectionTitle}
        </p>
      </motion.div>

      {/* Physical Envelope Container */}
      <div
        className="relative w-full aspect-[4/2.85] sm:aspect-[4/2.7] select-none"
        style={{ perspective: "1200px" }}
      >
        {/* Envelope Back Layer & Pocket Interior */}
        <div className="absolute inset-0 rounded-[4px] bg-[#E8DFD1] border border-[#D8CCB9] envelope-shadow overflow-hidden">
          <div className="paper-grain absolute inset-0 pointer-events-none" />
        </div>

        {/* Emerging Letter Card Preview inside the pocket */}
        <motion.div
          initial={false}
          animate={{
            y: isEmerging ? -92 : isFlapOpen ? -14 : 8,
            opacity: isFlapOpen ? 1 : 0,
            scale: isEmerging ? 0.98 : 0.94,
          }}
          transition={EMERGE_TRANSITION}
          aria-hidden="true"
          className="absolute inset-x-5 top-4 bottom-6 z-10 rounded-[3px] bg-[var(--paper-ivory)] border border-[var(--hairline)] shadow-md flex flex-col justify-between p-4 sm:p-5 pointer-events-none"
        >
          <div className="paper-grain absolute inset-0 rounded-[3px]" />
          <div className="relative flex items-center justify-between border-b border-[var(--hairline)] pb-2">
            <span className="font-hand text-base sm:text-lg text-[var(--postal-blue)]">
              {letter.salutation}
            </span>
            <span className="text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
              {letter.cards.length} Cards
            </span>
          </div>
          <div className="relative space-y-2 opacity-40">
            <div className="h-2 w-3/4 bg-[var(--ink-muted)]/30 rounded-full" />
            <div className="h-2 w-full bg-[var(--ink-muted)]/25 rounded-full" />
            <div className="h-2 w-5/6 bg-[var(--ink-muted)]/20 rounded-full" />
          </div>
        </motion.div>

        {/* Bottom & Side Envelope Body Flaps (Stationary) */}
        <div className="absolute inset-0 z-15 pointer-events-none overflow-hidden rounded-[4px]">
          <svg
            viewBox="0 0 400 280"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            {/* Left fold */}
            <polygon
              points="0,0 205,148 0,280"
              fill="#F3ECE0"
              stroke="#DFD4C3"
              strokeWidth="1.2"
            />
            {/* Right fold */}
            <polygon
              points="400,0 195,148 400,280"
              fill="#EFE7DA"
              stroke="#DFD4C3"
              strokeWidth="1.2"
            />
            {/* Bottom fold */}
            <polygon
              points="0,280 200,126 400,280"
              fill="#FAF6EE"
              stroke="#DFD4C3"
              strokeWidth="1.4"
            />
          </svg>
          <div className="paper-grain absolute inset-0" />
        </div>

        {/* Front Envelope Details (Postal Stamp, Postmark & Addressee) */}
        <div className="absolute inset-0 z-25 pointer-events-none p-4 sm:p-6 flex flex-col justify-between">
          {/* Top Row: Return address left, Stamp + Postmark right */}
          <div className="flex items-start justify-between">
            <motion.div
              initial={false}
              animate={{ opacity: isFlapOpen ? 0 : 1 }}
              transition={{ duration: 0.18 }}
              className="max-w-[52%]"
            >
              <p className="text-[9px] sm:text-[10px] tracking-[0.18em] uppercase text-[var(--postal-blue)]/80 font-semibold">
                PivotNPress
              </p>
              <p className="text-[10px] sm:text-[11px] text-[var(--ink-muted)] leading-snug mt-0.5">
                First Anniversary Desk
              </p>
            </motion.div>

            <div className="flex items-start">
              <Postmark
                location={letter.postmarkLocation}
                date={letter.postmarkDate}
                className="-mr-3 mt-1"
              />
              <PostalStamp yearLabel="YR 01" />
            </div>
          </div>

          {/* Bottom Row: Recipient Name & Personal Note */}
          <div className="mt-auto pt-6 text-left">
            <p className="text-[9px] sm:text-[10px] tracking-[0.18em] uppercase text-[var(--ink-muted)] mb-0.5">
              Prepared For
            </p>
            <h1 className="font-hand text-2xl sm:text-3xl text-[var(--ink-charcoal)] leading-none">
              {letter.recipientName}
            </h1>
            <p className="text-[11px] sm:text-xs text-[var(--postal-blue)] font-medium mt-1">
              {letter.recipientRole}
            </p>
            <p className="font-serif italic text-xs sm:text-[13px] text-[var(--ink-muted)] mt-1.5 line-clamp-2 max-w-[85%]">
              “{letter.envelopeNote}”
            </p>
          </div>
        </div>

        {/* Top Hinged Flap */}
        <EnvelopeFlap isOpen={isFlapOpen} />

        {/* Interactive Wax / Postal Seal Button */}
        <motion.button
          type="button"
          onClick={onOpen}
          disabled={phase !== "sealed"}
          aria-label={`Open letter for ${letter.recipientName}`}
          initial={false}
          animate={{
            scale: isUnsealing ? 0.82 : 1,
            opacity: isUnsealing ? 0 : 1,
          }}
          whileHover={phase === "sealed" ? { scale: 1.06 } : undefined}
          whileTap={phase === "sealed" ? { scale: 0.96 } : undefined}
          transition={{ duration: ENVELOPE_TIMINGS.unsealingMs / 1000 }}
          className="absolute left-1/2 top-[51%] -translate-x-1/2 -translate-y-1/2 z-30 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[var(--terracotta)] hover:bg-[var(--terracotta-deep)] text-[var(--paper-ivory)] shadow-[0_4px_14px_rgba(169,77,54,0.42),inset_0_1px_2px_rgba(255,255,255,0.28)] border-2 border-[#B35139] flex flex-col items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--postal-blue)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper-ivory)] disabled:pointer-events-none"
        >
          <span className="font-serif text-sm sm:text-base font-semibold tracking-wider leading-none">
            P&amp;P
          </span>
          <span className="text-[7px] tracking-[0.18em] uppercase opacity-85 mt-0.5">
            Open
          </span>
        </motion.button>
      </div>

      {/* Subtle instruction below envelope */}
      <motion.div
        initial={false}
        animate={{ opacity: phase === "sealed" ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="mt-6 sm:mt-8 text-center"
      >
        <button
          type="button"
          onClick={onOpen}
          disabled={phase !== "sealed"}
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-[var(--ink-muted)] hover:text-[var(--postal-blue)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
        >
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--terracotta)]" />
          <span>Tap the seal to open your letter</span>
        </button>
      </motion.div>
    </div>
  );
}
