"use client";

import { useState } from "react";
import type { AdminCardItem } from "@/types/admin";
import type { CardType } from "@/types/letter";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

interface CardEditorItemProps {
  card: AdminCardItem;
  index: number;
  total: number;
  collectionId: string;
  recipientId: string;
  onSave: (cardId: string, patch: Partial<AdminCardItem>) => Promise<void>;
  onMove: (index: number, direction: -1 | 1) => Promise<void>;
  onDelete: (cardId: string) => Promise<void>;
}

export function CardEditorItem({
  card,
  index,
  total,
  collectionId,
  recipientId,
  onSave,
  onMove,
  onDelete,
}: CardEditorItemProps) {
  const [type, setType] = useState<CardType>(card.type);
  const [isClosing, setIsClosing] = useState(card.isClosing);
  const [title, setTitle] = useState(card.title);
  const [body, setBody] = useState(card.body);
  const [caption, setCaption] = useState(card.caption ?? "");
  const [imagePath, setImagePath] = useState<string | null>(card.imagePath);
  const [signedUrl, setSignedUrl] = useState<string | null>(
    card.signedImageUrl
  );

  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isDirty =
    type !== card.type ||
    isClosing !== card.isClosing ||
    title !== card.title ||
    body !== card.body ||
    (caption || null) !== (card.caption || null) ||
    imagePath !== card.imagePath;

  async function handleSave() {
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSave(card.id, {
        type,
        isClosing,
        title,
        body,
        caption: caption.trim() ? caption.trim() : null,
        imagePath,
        signedImageUrl: signedUrl,
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError("Only JPEG, PNG, or WEBP images are supported.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError("Image must be smaller than 5 MB.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("collectionId", collectionId);
    formData.append("recipientId", recipientId);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media/upload");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setUploadProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = async () => {
      setUploadProgress(null);
      try {
        const res = JSON.parse(xhr.responseText) as {
          imagePath?: string;
          signedUrl?: string;
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300 && res.imagePath) {
          setImagePath(res.imagePath);
          setSignedUrl(res.signedUrl ?? null);
          await onSave(card.id, {
            imagePath: res.imagePath,
            signedImageUrl: res.signedUrl ?? null,
          });
        } else {
          setUploadError(res.error ?? "Upload failed.");
        }
      } catch {
        setUploadError("Unexpected upload response.");
      }
    };

    xhr.onerror = () => {
      setUploadProgress(null);
      setUploadError("Network error during upload.");
    };

    setUploadProgress(5);
    xhr.send(formData);
  }

  async function handleRemoveImage() {
    if (!imagePath) return;
    setUploadError(null);
    const currentPath = imagePath;
    setImagePath(null);
    setSignedUrl(null);
    await fetch("/api/admin/media/upload", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imagePath: currentPath }),
    });
    await onSave(card.id, { imagePath: null, signedImageUrl: null });
  }

  return (
    <article className="rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-5 space-y-4">
      {/* Card Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)]/70 pb-3">
        <div className="flex items-center gap-3">
          <span className="font-hand text-lg text-[var(--postal-blue)]">
            Card {String(index + 1).padStart(2, "0")}
          </span>
          <select
            aria-label="Card type"
            value={isClosing ? "closing" : type}
            onChange={(e) => {
              const val = e.target.value;
              if (val === "closing") {
                setType("text");
                setIsClosing(true);
              } else {
                setType(val as CardType);
                setIsClosing(false);
              }
            }}
            className="rounded-[3px] border border-[var(--hairline)] bg-[var(--paper-cream)] px-2.5 py-1 text-xs font-medium text-[var(--ink-charcoal)]"
          >
            <option value="text">Text Card</option>
            <option value="image">Image Card</option>
            <option value="quote">Quote Card</option>
            <option value="closing">Closing Card</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(index, -1)}
            aria-label="Move card up"
            className="px-2 py-1 rounded-[3px] border border-[var(--hairline)] text-xs disabled:opacity-35 cursor-pointer"
          >
            ↑
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMove(index, 1)}
            aria-label="Move card down"
            className="px-2 py-1 rounded-[3px] border border-[var(--hairline)] text-xs disabled:opacity-35 cursor-pointer"
          >
            ↓
          </button>
          {confirmDelete ? (
            <div className="flex items-center gap-1 ml-1">
              <button
                type="button"
                onClick={() => onDelete(card.id)}
                className="px-2.5 py-1 rounded-[3px] bg-[var(--terracotta)] text-[var(--paper-ivory)] text-xs font-medium cursor-pointer"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2 py-1 text-xs text-[var(--ink-muted)] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="px-2.5 py-1 rounded-[3px] border border-[var(--hairline)] text-xs text-[var(--ink-muted)] hover:text-[var(--terracotta-deep)] ml-1 cursor-pointer"
            >
              Remove
            </button>
          )}
        </div>
      </div>

      {/* Card Fields */}
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-medium mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm"
          />
        </div>

        {type === "image" && !isClosing ? (
          <div className="rounded-[3px] border border-[var(--hairline)] bg-[var(--paper-cream)]/60 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[var(--ink-charcoal)]">
                Private Photograph (JPEG/PNG/WEBP, max 5 MB)
              </span>
              {imagePath ? (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="text-xs text-[var(--terracotta-deep)] hover:underline cursor-pointer"
                >
                  Remove Photo
                </button>
              ) : null}
            </div>

            {signedUrl ? (
              <div className="w-full max-w-xs rounded-[2px] overflow-hidden border border-[var(--hairline)] bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={signedUrl}
                  alt={caption || title}
                  className="w-full aspect-[16/10] object-cover"
                />
              </div>
            ) : null}

            {uploadProgress !== null ? (
              <div className="space-y-1">
                <div className="h-1.5 w-full bg-[var(--hairline)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--postal-blue)] transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  Uploading… {uploadProgress}%
                </p>
              </div>
            ) : (
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileSelect}
                className="block text-xs text-[var(--ink-muted)] file:mr-3 file:py-1.5 file:px-3 file:rounded-[3px] file:border file:border-[var(--hairline)] file:bg-[var(--paper-ivory)] file:text-xs file:font-medium file:text-[var(--ink-charcoal)] file:cursor-pointer"
              />
            )}

            {uploadError ? (
              <p className="text-xs text-[var(--terracotta-deep)]">
                {uploadError}
              </p>
            ) : null}
          </div>
        ) : null}

        <div>
          <label className="block text-xs font-medium mb-1">
            {type === "quote" ? "Quote Text" : "Body"}
          </label>
          <textarea
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm font-serif"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">
            {type === "quote"
              ? "Attribution (Optional)"
              : "Caption / Subtitle (Optional)"}
          </label>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-1">
        {savedNotice ? (
          <span className="text-xs text-emerald-700">Saved ✓</span>
        ) : null}
        <button
          type="button"
          disabled={saving || !isDirty}
          onClick={handleSave}
          className="px-4 py-1.5 rounded-[3px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-xs font-medium disabled:opacity-45 cursor-pointer"
        >
          {saving ? "Saving…" : "Save Card"}
        </button>
      </div>
    </article>
  );
}
