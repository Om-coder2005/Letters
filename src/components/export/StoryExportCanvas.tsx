"use client";

import type { LetterCard, RecipientLetter } from "@/types/letter";

export const STORY_EXPORT_WIDTH = 1080;
export const STORY_EXPORT_HEIGHT = 1920;

interface StoryExportCanvasProps {
  letter: RecipientLetter;
  card: LetterCard;
  resolvedImageUrl: string | null;
  includePhoto: boolean;
}

export function StoryExportCanvas({
  letter,
  card,
  resolvedImageUrl,
  includePhoto,
}: StoryExportCanvasProps) {
  const showImage =
    includePhoto && card.type === "image" && Boolean(resolvedImageUrl);

  return (
    <div
      style={{
        width: `${STORY_EXPORT_WIDTH}px`,
        height: `${STORY_EXPORT_HEIGHT}px`,
      }}
      className="relative bg-[#EAE2D6] p-16 flex flex-col items-center justify-center text-[#23201D] select-none overflow-hidden"
    >
      {/* Inner Ivory Stationery Sheet */}
      <div className="relative w-full h-full bg-[#FAF6EE] border border-[#DFD4C3] rounded-[8px] shadow-[0_30px_80px_rgba(35,32,29,0.16)] px-20 py-24 flex flex-col justify-between">
        {/* Double Hairline Border */}
        <div className="absolute inset-8 border border-[#E2D9CC] pointer-events-none rounded-[4px]" />

        {/* Top Branding & Postal Header */}
        <div className="relative z-10 flex items-start justify-between border-b border-[#E2D9CC] pb-10">
          <div className="space-y-2">
            <p className="font-sans text-xl tracking-[0.24em] uppercase text-[#3B5875] font-semibold">
              PivotNPress
            </p>
            <p className="font-serif italic text-3xl text-[#6E675F]">
              {letter.collectionTitle}
            </p>
          </div>

          {/* Anniversary Postmark & Stamp */}
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-full border-2 border-dashed border-[#3B5875]/60 flex flex-col items-center justify-center text-center -rotate-12 text-[#3B5875]">
              <span className="font-sans text-[11px] tracking-[0.14em] uppercase font-semibold">
                {letter.postmarkLocation}
              </span>
              <span className="w-12 h-px bg-[#3B5875]/40 my-1" />
              <span className="font-sans text-[11px] tracking-[0.12em] uppercase">
                {letter.postmarkDate}
              </span>
            </div>

            <div className="w-24 h-28 bg-[#FAF6EE] border-2 border-[#3B5875]/45 p-2 flex flex-col items-center justify-between">
              <span className="font-sans text-[10px] tracking-[0.12em] uppercase font-semibold text-[#3B5875]">
                PivotNPress
              </span>
              <span className="w-7 h-7 rounded-full border-2 border-[#C8644B]" />
              <span className="font-sans text-[10px] tracking-[0.14em] uppercase text-[#3B5875]">
                YR 01
              </span>
            </div>
          </div>
        </div>

        {/* Center Editorial Content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center py-12 space-y-12">
          <div>
            <p className="font-sans text-lg tracking-[0.2em] uppercase text-[#6E675F] mb-2">
              A Letter For
            </p>
            <p className="font-hand text-6xl text-[#3B5875] leading-none">
              {letter.recipientName}
            </p>
          </div>

          {card.type === "quote" ? (
            <div className="py-10 space-y-10">
              <div className="font-serif text-9xl text-[#C8644B]/80 leading-none">
                “
              </div>
              <blockquote className="font-serif italic text-[52px] leading-[1.45] text-[#23201D]">
                {card.body}
              </blockquote>
              <div className="w-24 h-0.5 bg-[#3B5875]/35" />
              {card.caption ? (
                <p className="font-hand text-4xl text-[#3B5875]">
                  — {card.caption}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="space-y-10">
              <h2 className="font-serif text-[54px] font-medium text-[#23201D] leading-tight">
                {card.title}
              </h2>

              {showImage && resolvedImageUrl ? (
                <div className="bg-[#F2EAE0] p-5 border border-[#E2D9CC] rounded-[4px]">
                  <div className="w-full h-[480px] overflow-hidden bg-[#DFD6C7]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolvedImageUrl}
                      alt={card.caption ?? card.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {card.caption ? (
                    <p className="font-hand text-4xl text-[#6E675F] text-center pt-4">
                      {card.caption}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <p className="font-serif text-[36px] leading-[1.65] text-[#23201D]/90">
                {card.body}
              </p>

              {card.isClosing ? (
                <p className="font-hand text-5xl text-[#3B5875] whitespace-pre-line pt-4">
                  {letter.signature}
                </p>
              ) : null}
            </div>
          )}
        </div>

        {/* Bottom Anniversary Footer (no secret URLs) */}
        <div className="relative z-10 border-t border-[#E2D9CC] pt-10 flex items-center justify-between">
          <div>
            <p className="font-sans text-lg tracking-[0.2em] uppercase text-[#C8644B] font-semibold">
              First Anniversary Edition
            </p>
            <p className="font-sans text-base text-[#6E675F] mt-1">
              PivotNPress · Letters From The First Year
            </p>
          </div>
          <span className="font-hand text-4xl text-[#3B5875]">Year 01</span>
        </div>
      </div>
    </div>
  );
}
