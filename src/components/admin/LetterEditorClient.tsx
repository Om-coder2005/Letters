"use client";

import { useMemo, useState } from "react";
import { CardEditorItem } from "@/components/admin/CardEditorItem";
import { LivePreviewModal } from "@/components/admin/LivePreviewModal";
import { OneTimeLinkBanner } from "@/components/admin/OneTimeLinkBanner";
import type { AdminCardItem, AdminRecipientDetail } from "@/types/admin";
import type { PublishStatus } from "@/types/database";
import type { CardType, RecipientLetter } from "@/types/letter";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

interface LetterEditorClientProps {
  initialDetail: AdminRecipientDetail;
}

export function LetterEditorClient({ initialDetail }: LetterEditorClientProps) {
  const [recipient, setRecipient] = useState(initialDetail.recipient);
  const [cards, setCards] = useState<AdminCardItem[]>(initialDetail.cards);
  const [collection] = useState(initialDetail.collection);

  const [name, setName] = useState(recipient.name);
  const [savingMeta, setSavingMeta] = useState(false);

  // Quick Add Note state
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [newCaption, setNewCaption] = useState("");
  const [newType, setNewType] = useState<CardType>("text");
  const [newImagePath, setNewImagePath] = useState<string | null>(null);
  const [newSignedUrl, setNewSignedUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [addingCard, setAddingCard] = useState(false);

  const [showPreview, setShowPreview] = useState(false);
  const [revealedToken, setRevealedToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const previewLetter: RecipientLetter = useMemo(
    () => ({
      id: recipient.id,
      collectionTitle: collection.title,
      recipientName: name,
      recipientRole: recipient.roleOrTitle,
      envelopeNote: recipient.envelopeNote,
      salutation: `Hey ${name.trim().split(/\s+/)[0] || name},`,
      signature: "— PivotNPress",
      postmarkDate: collection.postmarkDate,
      postmarkLocation: collection.postmarkLocation,
      cards: cards.map((c, idx) => ({
        id: c.id,
        orderIndex: idx,
        type: c.type,
        title: c.title,
        body: c.body,
        caption: c.caption ?? undefined,
        imageUrl: c.signedImageUrl ?? undefined,
        isClosing: false,
      })),
    }),
    [
      cards,
      collection.postmarkDate,
      collection.postmarkLocation,
      collection.title,
      name,
      recipient.envelopeNote,
      recipient.id,
      recipient.roleOrTitle,
    ]
  );

  async function handleSavePerson(nextStatus?: PublishStatus) {
    setError(null);
    setStatusNotice(null);
    setSavingMeta(true);

    try {
      const res = await fetch(`/api/admin/recipients/${recipient.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          ...(nextStatus ? { status: nextStatus } : {}),
        }),
      });
      const data = (await res.json()) as {
        recipient?: typeof recipient;
        error?: string;
      };
      if (!res.ok || !data.recipient) {
        setError(data.error ?? "Failed to update.");
        return false;
      }
      setRecipient(data.recipient);
      setStatusNotice(
        nextStatus === "published"
          ? "Published! Your private link is ready."
          : nextStatus === "draft"
            ? "Moved to drafts."
            : "Name saved."
      );
      setTimeout(() => setStatusNotice(null), 2500);
      return true;
    } catch {
      setError("Network error while saving.");
      return false;
    } finally {
      setSavingMeta(false);
    }
  }

  async function handlePublishAndShare() {
    const ok = await handleSavePerson("published");
    if (ok && !revealedToken) {
      await handleTokenAction("regenerate");
    }
  }

  function handleNewFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Only JPEG, PNG, or WEBP images are supported.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image must be smaller than 5 MB.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("collectionId", collection.id);
    formData.append("recipientId", recipient.id);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media/upload");
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setUploadProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      setUploadProgress(null);
      try {
        const res = JSON.parse(xhr.responseText) as {
          imagePath?: string;
          signedUrl?: string;
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300 && res.imagePath) {
          setNewImagePath(res.imagePath);
          setNewSignedUrl(res.signedUrl ?? null);
          setNewType("image");
        } else {
          setError(res.error ?? "Upload failed.");
        }
      } catch {
        setError("Unexpected upload response.");
      }
    };
    xhr.onerror = () => {
      setUploadProgress(null);
      setError("Network error during upload.");
    };
    setUploadProgress(5);
    xhr.send(formData);
  }

  async function handleAddNote(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!newBody.trim()) return;
    setError(null);
    setAddingCard(true);

    try {
      const resolvedType: CardType = newImagePath ? "image" : newType;
      const res = await fetch(`/api/admin/recipients/${recipient.id}/cards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderIndex: cards.length,
          type: resolvedType,
          isClosing: false,
          title: newTitle.trim() || `Note ${cards.length + 1}`,
          body: newBody.trim(),
          caption: newCaption.trim() || null,
          imagePath: newImagePath,
        }),
      });
      const data = (await res.json()) as {
        card?: AdminCardItem;
        error?: string;
      };
      if (!res.ok || !data.card) {
        setError(data.error ?? "Failed to add note.");
        return;
      }

      setCards((prev) => [...prev, data.card!]);
      const createdNumber = cards.length + 1;
      setStatusNotice(`Card no. ${createdNumber} created!`);
      setTimeout(() => setStatusNotice(null), 3500);
      setNewTitle("");
      setNewBody("");
      setNewCaption("");
      setNewType("text");
      setNewImagePath(null);
      setNewSignedUrl(null);
    } finally {
      setAddingCard(false);
    }
  }

  async function handleSaveCard(
    cardId: string,
    patch: Partial<AdminCardItem>
  ) {
    setError(null);
    const res = await fetch(`/api/admin/cards/${cardId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(patch.type !== undefined ? { type: patch.type } : {}),
        ...(patch.isClosing !== undefined
          ? { isClosing: patch.isClosing }
          : {}),
        ...(patch.title !== undefined ? { title: patch.title } : {}),
        ...(patch.body !== undefined ? { body: patch.body } : {}),
        ...(patch.caption !== undefined ? { caption: patch.caption } : {}),
        ...(patch.imagePath !== undefined
          ? { imagePath: patch.imagePath }
          : {}),
      }),
    });
    const data = (await res.json()) as {
      card?: AdminCardItem;
      error?: string;
    };
    if (!res.ok || !data.card) {
      setError(data.error ?? "Failed to save note.");
      return;
    }
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? data.card! : c))
    );
  }

  async function handleMoveCard(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= cards.length) return;

    const next = [...cards];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    const reindexed = next.map((c, i) => ({ ...c, orderIndex: i }));
    setCards(reindexed);

    const res = await fetch(`/api/admin/recipients/${recipient.id}/cards`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderedCardIds: reindexed.map((c) => c.id),
      }),
    });
    if (!res.ok) {
      setError("Failed to save note order.");
    }
  }

  async function handleDeleteCard(cardId: string) {
    setError(null);
    const res = await fetch(`/api/admin/cards/${cardId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setError("Failed to delete note.");
      return;
    }
    setCards((prev) =>
      prev
        .filter((c) => c.id !== cardId)
        .map((c, idx) => ({ ...c, orderIndex: idx }))
    );
  }

  async function handleTokenAction(action: "regenerate" | "revoke") {
    setError(null);
    const res = await fetch(`/api/admin/recipients/${recipient.id}/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = (await res.json()) as {
      rawToken?: string;
      error?: string;
    };
    if (!res.ok) {
      setError(data.error ?? `Failed to ${action} link.`);
      return;
    }
    if (action === "revoke") {
      setRecipient((prev) => ({ ...prev, isRevoked: true }));
    } else if (data.rawToken) {
      setRecipient((prev) => ({ ...prev, isRevoked: false }));
      setRevealedToken(data.rawToken);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-7">
      {/* Person Header & Publish Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--hairline)] pb-5">
        <div className="space-y-2 flex-1 max-w-md">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] tracking-[0.16em] uppercase text-[var(--postal-blue)] font-semibold">
              Notes For
            </span>
            <span
              className={`text-[10px] tracking-[0.12em] uppercase px-2 py-0.5 rounded-[3px] font-semibold ${
                recipient.status === "published"
                  ? "bg-[var(--postal-blue)]/15 text-[var(--postal-blue)]"
                  : "bg-[var(--terracotta)]/15 text-[var(--terracotta-deep)]"
              }`}
            >
              {recipient.status}
            </span>
            {recipient.isRevoked ? (
              <span className="text-[10px] tracking-[0.12em] uppercase px-2 py-0.5 rounded-[3px] font-semibold bg-red-100 text-red-800">
                Link Revoked
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Person's name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="font-serif text-2xl sm:text-3xl font-medium text-[var(--ink-charcoal)] bg-transparent border-b border-transparent hover:border-[var(--hairline)] focus:border-[var(--postal-blue)] focus:outline-none w-full py-0.5"
            />
            {name.trim() !== recipient.name ? (
              <button
                type="button"
                disabled={savingMeta}
                onClick={() => handleSavePerson()}
                className="px-3 py-1 rounded-[4px] border border-[var(--hairline)] bg-[var(--paper-ivory)] text-xs font-medium shrink-0 cursor-pointer"
              >
                Save Name
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            disabled={cards.length === 0}
            onClick={() => setShowPreview(true)}
            className="px-3.5 py-2 rounded-[4px] border border-[var(--postal-blue)]/40 bg-[var(--paper-ivory)] text-xs font-medium text-[var(--postal-blue)] hover:bg-[var(--paper-cream)] disabled:opacity-45 cursor-pointer"
          >
            Preview
          </button>

          {recipient.status === "published" ? (
            <>
              <button
                type="button"
                disabled={savingMeta}
                onClick={() => handleSavePerson("draft")}
                className="px-3.5 py-2 rounded-[4px] border border-[var(--hairline)] bg-[var(--paper-ivory)] text-xs font-medium text-[var(--ink-charcoal)] cursor-pointer"
              >
                Move to Draft
              </button>
              <button
                type="button"
                onClick={() => handleTokenAction("regenerate")}
                className="px-4 py-2 rounded-[4px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-xs font-medium cursor-pointer"
              >
                Get New Private Link
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={savingMeta || cards.length === 0}
              onClick={handlePublishAndShare}
              className="px-4 py-2 rounded-[4px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-xs font-medium disabled:opacity-45 cursor-pointer"
            >
              Publish &amp; Get Link
            </button>
          )}
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-[4px] border border-[var(--terracotta)]/50 bg-[var(--terracotta)]/10 px-4 py-3 text-xs text-[var(--terracotta-deep)]"
        >
          {error}
        </div>
      ) : null}

      {statusNotice ? (
        <div className="rounded-[4px] border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
          {statusNotice}
        </div>
      ) : null}

      {revealedToken ? (
        <OneTimeLinkBanner
          recipientName={name}
          rawToken={revealedToken}
          onDismiss={() => setRevealedToken(null)}
        />
      ) : null}

      {/* Write a New Note */}
      <form
        onSubmit={handleAddNote}
        className="rounded-[6px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="font-hand text-lg text-[var(--postal-blue)] block leading-none">
              Card no. {cards.length + 1}
            </span>
            <h2 className="font-serif text-xl font-medium text-[var(--ink-charcoal)] mt-1">
              Write a note for {name.trim().split(/\s+/)[0] || name}
            </h2>
          </div>
          <select
            aria-label="New note style"
            value={newType}
            onChange={(e) => setNewType(e.target.value as CardType)}
            className="rounded-[4px] border border-[var(--hairline)] bg-[var(--paper-cream)] px-2.5 py-1 text-xs font-medium text-[var(--ink-charcoal)]"
          >
            <option value="text">Personal Note</option>
            <option value="quote">Quote</option>
          </select>
        </div>

        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Optional heading (e.g. Thank you for day one)"
          className="w-full rounded-[4px] border border-[var(--hairline)] bg-white/85 px-3 py-2 text-sm"
        />

        <textarea
          rows={4}
          required
          value={newBody}
          onChange={(e) => setNewBody(e.target.value)}
          placeholder="Write your personal message here…"
          className="w-full rounded-[4px] border border-[var(--hairline)] bg-white/85 px-3 py-2.5 text-sm font-serif"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="space-y-2">
            {newSignedUrl ? (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={newSignedUrl}
                  alt="Uploaded preview"
                  className="w-16 h-12 object-cover rounded-[3px] border border-[var(--hairline)]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setNewImagePath(null);
                    setNewSignedUrl(null);
                  }}
                  className="text-xs text-[var(--terracotta-deep)] hover:underline cursor-pointer"
                >
                  Remove Photo
                </button>
              </div>
            ) : uploadProgress !== null ? (
              <p className="text-xs text-[var(--ink-muted)]">
                Uploading photo… {uploadProgress}%
              </p>
            ) : (
              <label className="inline-flex items-center gap-2 text-xs text-[var(--postal-blue)] hover:underline cursor-pointer">
                <span>+ Attach optional photo</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleNewFileSelect}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <button
            type="submit"
            disabled={addingCard || !newBody.trim()}
            className="px-5 py-2.5 rounded-[4px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-xs font-medium disabled:opacity-50 cursor-pointer"
          >
            {addingCard ? "Creating…" : `Create Card no. ${cards.length + 1}`}
          </button>
        </div>

        {newImagePath ? (
          <input
            type="text"
            value={newCaption}
            onChange={(e) => setNewCaption(e.target.value)}
            placeholder="Optional photo caption…"
            className="w-full rounded-[4px] border border-[var(--hairline)] bg-white/85 px-3 py-2 text-sm"
          />
        ) : null}
      </form>

      {/* Existing Notes */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-medium text-[var(--ink-charcoal)]">
            Saved Notes ({cards.length})
          </h2>
          {!recipient.isRevoked && recipient.status === "published" ? (
            <button
              type="button"
              onClick={() => handleTokenAction("revoke")}
              className="text-xs text-[var(--terracotta-deep)] hover:underline cursor-pointer"
            >
              Revoke Current Link
            </button>
          ) : null}
        </div>

        {cards.length === 0 ? (
          <div className="rounded-[6px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-8 text-center space-y-1.5">
            <p className="font-serif text-lg text-[var(--ink-charcoal)]">
              No notes yet
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              Write your first note above to preview or publish.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {cards.map((card, idx) => (
              <CardEditorItem
                key={card.id}
                card={card}
                index={idx}
                total={cards.length}
                collectionId={collection.id}
                recipientId={recipient.id}
                onSave={handleSaveCard}
                onMove={handleMoveCard}
                onDelete={handleDeleteCard}
              />
            ))}
          </div>
        )}
      </section>

      {showPreview ? (
        <LivePreviewModal
          letter={previewLetter}
          onClose={() => setShowPreview(false)}
        />
      ) : null}
    </div>
  );
}
