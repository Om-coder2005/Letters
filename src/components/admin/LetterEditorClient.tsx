"use client";

import { useMemo, useState } from "react";
import { CardEditorItem } from "@/components/admin/CardEditorItem";
import { LivePreviewModal } from "@/components/admin/LivePreviewModal";
import { OneTimeLinkBanner } from "@/components/admin/OneTimeLinkBanner";
import type { AdminCardItem, AdminRecipientDetail } from "@/types/admin";
import type { PublishStatus } from "@/types/database";
import type { CardType, RecipientLetter } from "@/types/letter";

interface LetterEditorClientProps {
  initialDetail: AdminRecipientDetail;
}

export function LetterEditorClient({ initialDetail }: LetterEditorClientProps) {
  const [recipient, setRecipient] = useState(initialDetail.recipient);
  const [cards, setCards] = useState<AdminCardItem[]>(initialDetail.cards);
  const [collection] = useState(initialDetail.collection);

  // Envelope details form
  const [name, setName] = useState(recipient.name);
  const [roleOrTitle, setRoleOrTitle] = useState(recipient.roleOrTitle);
  const [envelopeNote, setEnvelopeNote] = useState(recipient.envelopeNote);
  const [salutation, setSalutation] = useState(recipient.salutation);
  const [signature, setSignature] = useState(recipient.signature);

  const [savingMeta, setSavingMeta] = useState(false);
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
      recipientRole: roleOrTitle,
      envelopeNote,
      salutation,
      signature,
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
        isClosing: c.isClosing,
      })),
    }),
    [
      cards,
      collection.postmarkDate,
      collection.postmarkLocation,
      collection.title,
      envelopeNote,
      name,
      recipient.id,
      roleOrTitle,
      salutation,
      signature,
    ]
  );

  async function handleSaveEnvelope(nextStatus?: PublishStatus) {
    setError(null);
    setStatusNotice(null);
    setSavingMeta(true);

    try {
      const res = await fetch(`/api/admin/recipients/${recipient.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          roleOrTitle,
          envelopeNote,
          salutation,
          signature,
          ...(nextStatus ? { status: nextStatus } : {}),
        }),
      });
      const data = (await res.json()) as {
        recipient?: typeof recipient;
        error?: string;
      };
      if (!res.ok || !data.recipient) {
        setError(data.error ?? "Failed to save envelope details.");
        return;
      }
      setRecipient(data.recipient);
      setStatusNotice(
        nextStatus === "published"
          ? "Letter published."
          : nextStatus === "draft"
            ? "Saved as draft."
            : "Envelope details saved."
      );
      setTimeout(() => setStatusNotice(null), 2500);
    } catch {
      setError("Network error while saving.");
    } finally {
      setSavingMeta(false);
    }
  }

  async function handleAddCard(preset: "text" | "image" | "quote" | "closing") {
    setError(null);
    setAddingCard(true);
    const type: CardType = preset === "closing" ? "text" : preset;
    const isClosing = preset === "closing";

    try {
      const res = await fetch(`/api/admin/recipients/${recipient.id}/cards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderIndex: cards.length,
          type,
          isClosing,
          title: isClosing
            ? "Looking Ahead"
            : type === "quote"
              ? "A Line Worth Keeping"
              : type === "image"
                ? "A Shared Memory"
                : "New Note",
          body: "Write your correspondence here…",
          caption: null,
          imagePath: null,
        }),
      });
      const data = (await res.json()) as {
        card?: AdminCardItem;
        error?: string;
      };
      if (!res.ok || !data.card) {
        setError(data.error ?? "Failed to add card.");
        return;
      }
      setCards((prev) => [...prev, data.card!]);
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
      setError(data.error ?? "Failed to save card.");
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
      setError("Failed to persist card order.");
    }
  }

  async function handleDeleteCard(cardId: string) {
    setError(null);
    const res = await fetch(`/api/admin/cards/${cardId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setError("Failed to delete card.");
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Studio Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--hairline)] pb-5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-serif text-3xl font-medium text-[var(--ink-charcoal)]">
              {name || recipient.name}
            </h1>
            <span
              className={`text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-[2px] font-semibold ${
                recipient.status === "published"
                  ? "bg-[var(--postal-blue)]/15 text-[var(--postal-blue)]"
                  : "bg-[var(--terracotta)]/15 text-[var(--terracotta-deep)]"
              }`}
            >
              {recipient.status}
            </span>
            {recipient.isRevoked ? (
              <span className="text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-[2px] font-semibold bg-red-100 text-red-800">
                Link Revoked
              </span>
            ) : null}
          </div>
          <p className="text-xs text-[var(--ink-muted)] mt-1">
            Collection: {collection.title} ({collection.status})
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            disabled={cards.length === 0}
            onClick={() => setShowPreview(true)}
            className="px-3.5 py-2 rounded-[3px] border border-[var(--postal-blue)]/40 bg-[var(--paper-ivory)] text-xs font-medium text-[var(--postal-blue)] hover:bg-[var(--paper-cream)] disabled:opacity-45 cursor-pointer"
          >
            Live Recipient Preview
          </button>
          <button
            type="button"
            disabled={savingMeta}
            onClick={() => handleSaveEnvelope("draft")}
            className="px-3.5 py-2 rounded-[3px] border border-[var(--hairline)] bg-[var(--paper-ivory)] text-xs font-medium text-[var(--ink-charcoal)] cursor-pointer"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={savingMeta || cards.length === 0}
            onClick={() =>
              handleSaveEnvelope(
                recipient.status === "published" ? "draft" : "published"
              )
            }
            className="px-4 py-2 rounded-[3px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-xs font-medium disabled:opacity-45 cursor-pointer"
          >
            {recipient.status === "published"
              ? "Unpublish Letter"
              : "Publish Letter"}
          </button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-[3px] border border-[var(--terracotta)]/50 bg-[var(--terracotta)]/10 px-4 py-3 text-xs text-[var(--terracotta-deep)]"
        >
          {error}
        </div>
      ) : null}

      {statusNotice ? (
        <div className="rounded-[3px] border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Envelope Details & Link Security */}
        <aside className="space-y-5">
          <section className="rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-5 space-y-4">
            <h2 className="font-serif text-xl font-medium text-[var(--ink-charcoal)]">
              Envelope &amp; Stationery
            </h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Recipient Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Role or Title
                </label>
                <input
                  type="text"
                  value={roleOrTitle}
                  onChange={(e) => setRoleOrTitle(e.target.value)}
                  className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Envelope Note
                </label>
                <input
                  type="text"
                  value={envelopeNote}
                  onChange={(e) => setEnvelopeNote(e.target.value)}
                  className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Salutation
                </label>
                <input
                  type="text"
                  value={salutation}
                  onChange={(e) => setSalutation(e.target.value)}
                  className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Signature
                </label>
                <textarea
                  rows={2}
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="button"
                disabled={savingMeta}
                onClick={() => handleSaveEnvelope()}
                className="w-full py-2 rounded-[3px] bg-[var(--postal-blue)] text-[var(--paper-ivory)] text-xs font-medium cursor-pointer"
              >
                {savingMeta ? "Saving…" : "Save Envelope Details"}
              </button>
            </div>
          </section>

          <section className="rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-5 space-y-3">
            <h2 className="font-serif text-lg font-medium text-[var(--ink-charcoal)]">
              Private Access Link
            </h2>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
              Links are stored as one-way cryptographic hashes. Regenerating a
              link immediately invalidates the previous URL.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleTokenAction("regenerate")}
                className="w-full py-2 rounded-[3px] border border-[var(--postal-blue)]/40 bg-[var(--paper-cream)] text-xs font-medium text-[var(--postal-blue)] cursor-pointer"
              >
                Regenerate Private Link
              </button>
              {!recipient.isRevoked ? (
                <button
                  type="button"
                  onClick={() => handleTokenAction("revoke")}
                  className="w-full py-2 rounded-[3px] border border-[var(--hairline)] text-xs text-[var(--terracotta-deep)] cursor-pointer"
                >
                  Revoke Current Link
                </button>
              ) : null}
            </div>
          </section>
        </aside>

        {/* Right Column: Card Stack Studio */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-xl font-medium text-[var(--ink-charcoal)]">
              Letter Cards ({cards.length})
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={addingCard}
                onClick={() => handleAddCard("text")}
                className="px-3 py-1.5 rounded-[3px] border border-[var(--hairline)] bg-[var(--paper-ivory)] text-xs font-medium cursor-pointer"
              >
                + Text
              </button>
              <button
                type="button"
                disabled={addingCard}
                onClick={() => handleAddCard("image")}
                className="px-3 py-1.5 rounded-[3px] border border-[var(--hairline)] bg-[var(--paper-ivory)] text-xs font-medium cursor-pointer"
              >
                + Image
              </button>
              <button
                type="button"
                disabled={addingCard}
                onClick={() => handleAddCard("quote")}
                className="px-3 py-1.5 rounded-[3px] border border-[var(--hairline)] bg-[var(--paper-ivory)] text-xs font-medium cursor-pointer"
              >
                + Quote
              </button>
              <button
                type="button"
                disabled={addingCard}
                onClick={() => handleAddCard("closing")}
                className="px-3 py-1.5 rounded-[3px] border border-[var(--hairline)] bg-[var(--paper-ivory)] text-xs font-medium cursor-pointer"
              >
                + Closing
              </button>
            </div>
          </div>

          {cards.length === 0 ? (
            <div className="rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-8 text-center space-y-2">
              <p className="font-serif text-lg text-[var(--ink-charcoal)]">
                This envelope is empty
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                Add at least one card above to preview or publish this letter.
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
      </div>

      {showPreview ? (
        <LivePreviewModal
          letter={previewLetter}
          onClose={() => setShowPreview(false)}
        />
      ) : null}
    </div>
  );
}
