"use client";

import { RecipientExperience } from "@/components/experience/RecipientExperience";
import type { RecipientLetter } from "@/types/letter";

interface LivePreviewModalProps {
  letter: RecipientLetter;
  onClose: () => void;
}

export function LivePreviewModal({ letter, onClose }: LivePreviewModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Live recipient preview for ${letter.recipientName}`}
      className="fixed inset-0 z-50 bg-[var(--paper-desk)] overflow-y-auto"
    >
      <div className="sticky top-0 z-50 flex items-center justify-between px-4 sm:px-6 h-14 bg-[var(--paper-ivory)]/95 border-b border-[var(--hairline)]">
        <p className="text-xs tracking-[0.16em] uppercase text-[var(--postal-blue)] font-semibold">
          Live Recipient Preview · {letter.recipientName}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="px-3.5 py-1.5 rounded-[3px] bg-[var(--postal-blue)] text-[var(--paper-ivory)] text-xs font-medium cursor-pointer"
        >
          Close Preview ✕
        </button>
      </div>

      {/* Reuses the exact Phase 1 RecipientExperience component */}
      <RecipientExperience letter={letter} />
    </div>
  );
}
