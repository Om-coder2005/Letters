"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CARD_EXPORT_HEIGHT,
  CARD_EXPORT_WIDTH,
  IndividualCardExportCanvas,
} from "@/components/export/IndividualCardExportCanvas";
import {
  STORY_EXPORT_HEIGHT,
  STORY_EXPORT_WIDTH,
  StoryExportCanvas,
} from "@/components/export/StoryExportCanvas";
import {
  downloadPngDataUrl,
  isMobileFileShareSupported,
  renderNodeToPng,
  resolveExportImageDataUrl,
  sharePngDataUrl,
} from "@/lib/export-png";
import type { RecipientLetter } from "@/types/letter";

type ExportFormat = "story" | "card";

interface ExportStudioModalProps {
  letter: RecipientLetter;
  initialCardId: string;
  onClose: () => void;
}

export function ExportStudioModal({
  letter,
  initialCardId,
  onClose,
}: ExportStudioModalProps) {
  const [selectedCardId, setSelectedCardId] = useState(initialCardId);
  const [format, setFormat] = useState<ExportFormat>("story");
  const [includePhoto, setIncludePhoto] = useState(true);
  const [includeBranding, setIncludeBranding] = useState(true);

  const [resolvedImageUrl, setResolvedImageUrl] = useState<string | null>(null);
  const [imageWarning, setImageWarning] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);
  const [canShare] = useState(() => isMobileFileShareSupported());

  const captureRef = useRef<HTMLDivElement>(null);

  const selectedCard = useMemo(
    () =>
      letter.cards.find((c) => c.id === selectedCardId) ?? letter.cards[0],
    [letter.cards, selectedCardId]
  );

  // Resolve and inline image as data URL to prevent CORS canvas tainting
  useEffect(() => {
    let active = true;
    const sourceUrl = selectedCard?.imageUrl;

    resolveExportImageDataUrl(sourceUrl).then((dataUrl) => {
      if (!active) return;
      if (sourceUrl && !dataUrl) {
        setResolvedImageUrl(null);
        setImageWarning(
          "Photo could not be loaded for export; text-only layout will be used."
        );
      } else {
        setImageWarning(null);
        setResolvedImageUrl(dataUrl);
      }
    });

    return () => {
      active = false;
    };
  }, [selectedCard?.imageUrl]);

  const exportWidth =
    format === "story" ? STORY_EXPORT_WIDTH : CARD_EXPORT_WIDTH;
  const exportHeight =
    format === "story" ? STORY_EXPORT_HEIGHT : CARD_EXPORT_HEIGHT;

  // Preview scaling for clean fit inside modal on mobile & desktop
  const previewScale = format === "story" ? 0.22 : 0.28;

  async function generatePng(): Promise<string | null> {
    if (!captureRef.current) return null;
    setExportError(null);
    setExportSuccess(null);
    setExporting(true);

    try {
      return await renderNodeToPng(
        captureRef.current,
        exportWidth,
        exportHeight
      );
    } catch {
      setExportError("Unable to render PNG. Please try again.");
      return null;
    } finally {
      setExporting(false);
    }
  }

  async function handleDownload() {
    const dataUrl = await generatePng();
    if (!dataUrl) return;
    const filename =
      format === "story"
        ? `pivotnpress-story-card-${selectedCard.orderIndex + 1}.png`
        : `pivotnpress-letter-card-${selectedCard.orderIndex + 1}.png`;
    downloadPngDataUrl(dataUrl, filename);
    setExportSuccess(`Downloaded ${exportWidth} × ${exportHeight} PNG.`);
  }

  async function handleShare() {
    const dataUrl = await generatePng();
    if (!dataUrl) return;
    const filename =
      format === "story"
        ? `pivotnpress-story-card-${selectedCard.orderIndex + 1}.png`
        : `pivotnpress-letter-card-${selectedCard.orderIndex + 1}.png`;

    const outcome = await sharePngDataUrl(
      dataUrl,
      filename,
      `PivotNPress · ${letter.collectionTitle}`
    );

    if (outcome === "shared") {
      setExportSuccess("Shared keepsake image.");
    } else if (outcome === "unsupported") {
      downloadPngDataUrl(dataUrl, filename);
      setExportSuccess("Direct share unavailable; downloaded PNG instead.");
    }
  }

  if (!selectedCard) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export Letter Keepsake"
      className="fixed inset-0 z-50 bg-[#23201D]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] paper-shadow overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[var(--hairline)] bg-[var(--paper-cream)]/60">
          <div>
            <p className="text-[10px] tracking-[0.18em] uppercase text-[var(--postal-blue)] font-semibold">
              Keepsake Studio
            </p>
            <h2 className="font-serif text-xl font-medium text-[var(--ink-charcoal)]">
              Save or Share a Letter Card
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export studio"
            className="px-3 py-1.5 rounded-[3px] border border-[var(--hairline)] bg-[var(--paper-ivory)] text-xs font-medium text-[var(--ink-charcoal)] cursor-pointer"
          >
            Close ✕
          </button>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 sm:p-6 items-start">
          {/* Controls */}
          <div className="space-y-5">
            <div>
              <label
                htmlFor="export-format"
                className="block text-xs font-medium text-[var(--ink-charcoal)] mb-2"
              >
                Export Format
              </label>
              <div
                id="export-format"
                className="grid grid-cols-2 gap-2"
              >
                <button
                  type="button"
                  onClick={() => setFormat("story")}
                  className={`py-2.5 px-3 rounded-[3px] border text-xs font-medium text-left transition-colors cursor-pointer ${
                    format === "story"
                      ? "border-[var(--postal-blue)] bg-[var(--postal-blue)] text-[var(--paper-ivory)]"
                      : "border-[var(--hairline)] bg-white/70 text-[var(--ink-charcoal)]"
                  }`}
                >
                  <span className="block font-semibold">Instagram Story</span>
                  <span className="text-[10px] opacity-80">1080 × 1920 PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormat("card")}
                  className={`py-2.5 px-3 rounded-[3px] border text-xs font-medium text-left transition-colors cursor-pointer ${
                    format === "card"
                      ? "border-[var(--postal-blue)] bg-[var(--postal-blue)] text-[var(--paper-ivory)]"
                      : "border-[var(--hairline)] bg-white/70 text-[var(--ink-charcoal)]"
                  }`}
                >
                  <span className="block font-semibold">Individual Card</span>
                  <span className="text-[10px] opacity-80">1080 × 1350 PNG</span>
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="export-card-select"
                className="block text-xs font-medium text-[var(--ink-charcoal)] mb-1.5"
              >
                Select Card
              </label>
              <select
                id="export-card-select"
                value={selectedCard.id}
                onChange={(e) => setSelectedCardId(e.target.value)}
                className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/85 px-3 py-2 text-sm text-[var(--ink-charcoal)]"
              >
                {letter.cards.map((c, idx) => (
                  <option key={c.id} value={c.id}>
                    {String(idx + 1).padStart(2, "0")}. {c.title} ({c.type})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5 pt-1">
              {selectedCard.type === "image" && selectedCard.imageUrl ? (
                <label className="flex items-center gap-2.5 text-xs text-[var(--ink-charcoal)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includePhoto}
                    onChange={(e) => setIncludePhoto(e.target.checked)}
                    className="rounded border-[var(--hairline)]"
                  />
                  <span>Include photograph in export</span>
                </label>
              ) : null}

              {format === "card" ? (
                <label className="flex items-center gap-2.5 text-xs text-[var(--ink-charcoal)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeBranding}
                    onChange={(e) => setIncludeBranding(e.target.checked)}
                    className="rounded border-[var(--hairline)]"
                  />
                  <span>Include PivotNPress branding</span>
                </label>
              ) : null}
            </div>

            {imageWarning ? (
              <p className="text-xs text-[var(--terracotta-deep)] bg-[var(--terracotta)]/10 border border-[var(--terracotta)]/30 rounded-[3px] px-3 py-2">
                {imageWarning}
              </p>
            ) : null}

            {exportError ? (
              <p
                role="alert"
                className="text-xs text-[var(--terracotta-deep)] bg-[var(--terracotta)]/10 border border-[var(--terracotta)]/40 rounded-[3px] px-3 py-2"
              >
                {exportError}
              </p>
            ) : null}

            {exportSuccess ? (
              <p
                role="status"
                className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-[3px] px-3 py-2"
              >
                {exportSuccess}
              </p>
            ) : null}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                disabled={exporting}
                onClick={handleDownload}
                className="flex-1 py-2.5 px-4 rounded-[3px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-xs font-medium disabled:opacity-50 cursor-pointer"
              >
                {exporting ? "Rendering PNG…" : "Download PNG"}
              </button>

              {canShare ? (
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleShare}
                  className="py-2.5 px-4 rounded-[3px] border border-[var(--postal-blue)]/40 bg-[var(--paper-cream)] text-xs font-medium text-[var(--postal-blue)] disabled:opacity-50 cursor-pointer"
                >
                  Share
                </button>
              ) : null}
            </div>

            <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
              Your private correspondence link is never included in exported
              images.
            </p>
          </div>

          {/* Scaled Visual Preview */}
          <div className="flex flex-col items-center justify-center rounded-[4px] bg-[var(--paper-desk)] border border-[var(--hairline)] p-4 overflow-hidden">
            <div
              style={{
                width: `${exportWidth * previewScale}px`,
                height: `${exportHeight * previewScale}px`,
              }}
              className="relative overflow-hidden shadow-md rounded-[3px]"
            >
              <div
                style={{
                  width: `${exportWidth}px`,
                  height: `${exportHeight}px`,
                  transform: `scale(${previewScale})`,
                  transformOrigin: "top left",
                }}
              >
                {format === "story" ? (
                  <StoryExportCanvas
                    letter={letter}
                    card={selectedCard}
                    resolvedImageUrl={resolvedImageUrl}
                    includePhoto={includePhoto}
                  />
                ) : (
                  <IndividualCardExportCanvas
                    letter={letter}
                    card={selectedCard}
                    resolvedImageUrl={resolvedImageUrl}
                    includePhoto={includePhoto}
                    includeBranding={includeBranding}
                  />
                )}
              </div>
            </div>
            <p className="text-[10px] tracking-[0.14em] uppercase text-[var(--ink-muted)] mt-3">
              Preview · {exportWidth} × {exportHeight} px
            </p>
          </div>
        </div>
      </div>

      {/* Off-screen Full-Resolution Capture Node */}
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 pointer-events-none"
      >
        <div ref={captureRef}>
          {format === "story" ? (
            <StoryExportCanvas
              letter={letter}
              card={selectedCard}
              resolvedImageUrl={resolvedImageUrl}
              includePhoto={includePhoto}
            />
          ) : (
            <IndividualCardExportCanvas
              letter={letter}
              card={selectedCard}
              resolvedImageUrl={resolvedImageUrl}
              includePhoto={includePhoto}
              includeBranding={includeBranding}
            />
          )}
        </div>
      </div>
    </div>
  );
}
