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

  const bodyLength = card.body.length;
  const bodyTextClass =
    bodyLength > 520
      ? "font-serif text-[25px] leading-[1.52] text-[#23201D]/90 whitespace-pre-line break-words"
      : bodyLength > 260
        ? "font-serif text-[30px] leading-[1.58] text-[#23201D]/90 whitespace-pre-line break-words"
        : "font-serif text-[36px] leading-[1.65] text-[#23201D]/90 whitespace-pre-line break-words";

  return (
    <div
      style={{
        width: `${STORY_EXPORT_WIDTH}px`,
        height: `${STORY_EXPORT_HEIGHT}px`,
      }}
      className="relative bg-[#EAE2D6] p-16 flex flex-col items-center justify-center text-[#23201D] select-none overflow-hidden"
    >
      {/* Inner Warm Ivory Note Sheet */}
      <div className="relative w-full h-full bg-[#FAF6EE] border border-[#DFD4C3] rounded-[12px] shadow-[0_30px_80px_rgba(35,32,29,0.14)] px-20 py-24 flex flex-col justify-between">
        {/* Top Header */}
        <div className="relative z-10 flex items-center justify-between border-b border-[#E2D9CC] pb-10">
          <div className="space-y-2">
            <p className="font-sans text-xl tracking-[0.22em] uppercase text-[#3B5875] font-semibold">
              PivotNPress
            </p>
            <p className="font-serif italic text-3xl text-[#6E675F]">
              Year One · Personal Notes
            </p>
          </div>

          <span className="font-hand text-4xl text-[#C8644B]">
            Year 01
          </span>
        </div>

        {/* Center Note Content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center py-12 space-y-12">
          <div>
            <p className="font-sans text-lg tracking-[0.18em] uppercase text-[#6E675F] mb-2">
              For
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
                <div className="bg-[#F2EAE0] p-5 border border-[#E2D9CC] rounded-[6px]">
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

              <p className={bodyTextClass}>
                {card.body}
              </p>
            </div>
          )}
        </div>

        {/* Bottom Footer (no secret URLs) */}
        <div className="relative z-10 border-t border-[#E2D9CC] pt-10 flex items-center justify-between">
          <div>
            <p className="font-sans text-lg tracking-[0.18em] uppercase text-[#C8644B] font-semibold">
              First Anniversary
            </p>
            <p className="font-sans text-base text-[#6E675F] mt-1">
              PivotNPress · Football Content &amp; Stories
            </p>
          </div>
          <span className="font-hand text-4xl text-[#3B5875]">— PivotNPress</span>
        </div>
      </div>
    </div>
  );
}
