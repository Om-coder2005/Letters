"use client";

import type { LetterCard, RecipientLetter } from "@/types/letter";

export const CARD_EXPORT_WIDTH = 1080;
export const CARD_EXPORT_HEIGHT = 1350;

interface IndividualCardExportCanvasProps {
  letter: RecipientLetter;
  card: LetterCard;
  resolvedImageUrl: string | null;
  includePhoto: boolean;
  includeBranding: boolean;
}

export function IndividualCardExportCanvas({
  letter,
  card,
  resolvedImageUrl,
  includePhoto,
  includeBranding,
}: IndividualCardExportCanvasProps) {
  const showImage =
    includePhoto && card.type === "image" && Boolean(resolvedImageUrl);
  const formattedNum = String(card.orderIndex + 1).padStart(2, "0");
  const formattedTotal = String(letter.cards.length).padStart(2, "0");

  return (
    <div
      style={{
        width: `${CARD_EXPORT_WIDTH}px`,
        height: `${CARD_EXPORT_HEIGHT}px`,
      }}
      className="relative bg-[#EAE2D6] p-14 flex items-center justify-center text-[#23201D] select-none overflow-hidden"
    >
      {/* Main Ivory Card */}
      <div className="relative w-full h-full bg-[#FAF6EE] border border-[#E2D9CC] rounded-[6px] shadow-[0_24px_60px_rgba(35,32,29,0.14)] p-16 flex flex-col justify-between">
        {/* Inner Hairline Frame */}
        <div className="absolute inset-6 border border-[#E2D9CC] pointer-events-none rounded-[3px]" />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between border-b border-[#E2D9CC] pb-6">
          <span className="font-sans text-xl tracking-[0.2em] uppercase text-[#3B5875] font-semibold">
            {includeBranding
              ? `PivotNPress · ${letter.collectionTitle}`
              : letter.collectionTitle}
          </span>
          <span className="font-hand text-3xl text-[#6E675F] tabular-nums">
            {formattedNum} / {formattedTotal}
          </span>
        </div>

        {/* Body */}
        <div className="relative z-10 flex-1 flex flex-col justify-center py-10">
          {card.type === "quote" ? (
            <div className="text-center space-y-10 px-8">
              <div className="font-serif text-8xl text-[#C8644B]/75 leading-none">
                “
              </div>
              <blockquote className="font-serif italic text-[46px] leading-[1.45] text-[#23201D]">
                {card.body}
              </blockquote>
              <div className="w-24 h-0.5 bg-[#3B5875]/35 mx-auto" />
              {card.caption ? (
                <p className="font-hand text-4xl text-[#3B5875]">
                  — {card.caption}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="space-y-8">
              {card.orderIndex === 0 ? (
                <p className="font-hand text-5xl text-[#3B5875]">
                  {letter.salutation}
                </p>
              ) : null}

              <h2 className="font-serif text-5xl font-medium text-[#23201D] leading-tight">
                {card.title}
              </h2>

              {showImage && resolvedImageUrl ? (
                <div className="bg-[#F2EAE0] p-4 border border-[#E2D9CC] rounded-[3px]">
                  <div className="w-full h-[380px] overflow-hidden bg-[#DFD6C7]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolvedImageUrl}
                      alt={card.caption ?? card.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {card.caption ? (
                    <p className="font-hand text-3xl text-[#6E675F] text-center pt-3">
                      {card.caption}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <p className="font-serif text-[32px] leading-[1.65] text-[#23201D]/90 whitespace-pre-line break-words">
                {card.body}
              </p>

              {card.isClosing ? (
                <p className="font-hand text-4xl text-[#3B5875] whitespace-pre-line pt-4">
                  {letter.signature}
                </p>
              ) : !showImage && card.caption ? (
                <p className="font-hand text-3xl text-[#6E675F] pt-2">
                  {card.caption}
                </p>
              ) : null}
            </div>
          )}
        </div>

        {/* Footer (no UI buttons, no secret URLs) */}
        <div className="relative z-10 flex items-center justify-between border-t border-[#E2D9CC] pt-6 font-sans text-lg tracking-[0.16em] uppercase text-[#6E675F]">
          <span>For {letter.recipientName}</span>
          <span className="text-[#C8644B]">
            {includeBranding ? "First Anniversary" : letter.postmarkDate}
          </span>
        </div>
      </div>
    </div>
  );
}
