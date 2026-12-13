"use client";

import Link from "next/link";
import { useState } from "react";
import { OneTimeLinkBanner } from "@/components/admin/OneTimeLinkBanner";
import type { AdminRecipientSummary } from "@/types/admin";
import type { CollectionRow, PublishStatus } from "@/types/database";

interface CollectionDetailClientProps {
  initialCollection: CollectionRow;
  initialRecipients: AdminRecipientSummary[];
}

export function CollectionDetailClient({
  initialCollection,
  initialRecipients,
}: CollectionDetailClientProps) {
  const [collection, setCollection] = useState(initialCollection);
  const [recipients, setRecipients] = useState(initialRecipients);
  const [showAddForm, setShowAddForm] = useState(false);

  // Add recipient form state
  const [name, setName] = useState("");
  const [roleOrTitle, setRoleOrTitle] = useState("");
  const [envelopeNote, setEnvelopeNote] = useState("");
  const [salutation, setSalutation] = useState("");
  const [signature, setSignature] = useState(
    "With deepest gratitude,\nThe PivotNPress Desk"
  );

  // One-time link reveal state
  const [revealedLink, setRevealedLink] = useState<{
    recipientName: string;
    rawToken: string;
  } | null>(null);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [savingCollection, setSavingCollection] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggleCollectionStatus() {
    setError(null);
    setSavingCollection(true);
    const nextStatus: PublishStatus =
      collection.status === "published" ? "draft" : "published";

    try {
      const res = await fetch(`/api/admin/collections/${collection.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as {
        collection?: CollectionRow;
        error?: string;
      };
      if (!res.ok || !data.collection) {
        setError(data.error ?? "Failed to update collection status.");
        return;
      }
      setCollection(data.collection);
    } catch {
      setError("Network error while updating collection.");
    } finally {
      setSavingCollection(false);
    }
  }

  async function handleAddRecipient(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusyId("create");

    try {
      const res = await fetch("/api/admin/recipients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collectionId: collection.id,
          name,
          roleOrTitle,
          envelopeNote,
          salutation: salutation || `Dear ${name.split(" ")[0] ?? name},`,
          signature,
          status: "draft",
        }),
      });
      const data = (await res.json()) as {
        recipient?: AdminRecipientSummary;
        rawToken?: string;
        error?: string;
      };
      if (!res.ok || !data.recipient || !data.rawToken) {
        setError(data.error ?? "Failed to add recipient.");
        return;
      }

      setRecipients((prev) => [data.recipient!, ...prev]);
      setRevealedLink({
        recipientName: data.recipient.name,
        rawToken: data.rawToken,
      });
      setName("");
      setRoleOrTitle("");
      setEnvelopeNote("");
      setSalutation("");
      setShowAddForm(false);
    } catch {
      setError("Network error while adding recipient.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleTokenAction(
    recipient: AdminRecipientSummary,
    action: "revoke" | "regenerate"
  ) {
    setError(null);
    setBusyId(recipient.id);

    try {
      const res = await fetch(`/api/admin/recipients/${recipient.id}/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = (await res.json()) as {
        rawToken?: string;
        isRevoked?: boolean;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error ?? `Failed to ${action} token.`);
        return;
      }

      if (action === "revoke") {
        setRecipients((prev) =>
          prev.map((r) =>
            r.id === recipient.id ? { ...r, isRevoked: true } : r
          )
        );
      } else if (data.rawToken) {
        setRecipients((prev) =>
          prev.map((r) =>
            r.id === recipient.id ? { ...r, isRevoked: false } : r
          )
        );
        setRevealedLink({
          recipientName: recipient.name,
          rawToken: data.rawToken,
        });
      }
    } catch {
      setError("Network error while updating token.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteRecipient(id: string) {
    setError(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/recipients/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Failed to delete recipient.");
        return;
      }
      setRecipients((prev) => prev.filter((r) => r.id !== id));
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-7">
      {/* Collection Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--hairline)] pb-6">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-serif text-3xl font-medium text-[var(--ink-charcoal)]">
              {collection.title}
            </h1>
            <span
              className={`text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-[2px] font-semibold ${
                collection.status === "published"
                  ? "bg-[var(--postal-blue)]/15 text-[var(--postal-blue)]"
                  : "bg-[var(--terracotta)]/15 text-[var(--terracotta-deep)]"
              }`}
            >
              {collection.status}
            </span>
          </div>
          <p className="text-xs text-[var(--ink-muted)] mt-1">
            Postmark: {collection.postmark_location} · {collection.postmark_date}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={savingCollection}
            onClick={handleToggleCollectionStatus}
            className="px-3.5 py-2 rounded-[3px] border border-[var(--hairline)] bg-[var(--paper-ivory)] text-xs font-medium text-[var(--ink-charcoal)] hover:border-[var(--postal-blue)]/50 cursor-pointer"
          >
            {savingCollection
              ? "Updating…"
              : collection.status === "published"
                ? "Unpublish Collection"
                : "Publish Collection"}
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="px-4 py-2 rounded-[3px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-xs font-medium cursor-pointer"
          >
            {showAddForm ? "Cancel" : "+ Add Recipient"}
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

      {revealedLink ? (
        <OneTimeLinkBanner
          recipientName={revealedLink.recipientName}
          rawToken={revealedLink.rawToken}
          onDismiss={() => setRevealedLink(null)}
        />
      ) : null}

      {/* Add Recipient Form */}
      {showAddForm ? (
        <form
          onSubmit={handleAddRecipient}
          className="rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] paper-shadow p-6 space-y-4"
        >
          <h2 className="font-serif text-xl font-medium text-[var(--ink-charcoal)]">
            New Recipient Envelope
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">
                Recipient Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Mercer"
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
                placeholder="Founding Contributor"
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
                placeholder="Dear Alex,"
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
                placeholder="For the late nights and belief from day one."
                className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Signature</label>
            <textarea
              rows={2}
              required
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-[3px] border border-[var(--hairline)] text-xs text-[var(--ink-muted)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busyId === "create"}
              className="px-4 py-2 rounded-[3px] bg-[var(--postal-blue)] text-[var(--paper-ivory)] text-xs font-medium disabled:opacity-50 cursor-pointer"
            >
              {busyId === "create"
                ? "Creating…"
                : "Create Recipient & Generate Link"}
            </button>
          </div>
        </form>
      ) : null}

      {/* Recipients List */}
      {recipients.length === 0 ? (
        <div className="rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-8 text-center space-y-2">
          <p className="font-serif text-lg text-[var(--ink-charcoal)]">
            No recipients in this collection yet
          </p>
          <p className="text-xs text-[var(--ink-muted)]">
            Add a recipient to compose their letter cards and generate a unique
            private link.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {recipients.map((rec) => (
            <article
              key={rec.id}
              className="rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-serif text-xl font-medium text-[var(--ink-charcoal)]">
                    {rec.name}
                  </h3>
                  <span
                    className={`text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-[2px] font-semibold ${
                      rec.status === "published"
                        ? "bg-[var(--postal-blue)]/15 text-[var(--postal-blue)]"
                        : "bg-[var(--terracotta)]/15 text-[var(--terracotta-deep)]"
                    }`}
                  >
                    {rec.status}
                  </span>
                  {rec.isRevoked ? (
                    <span className="text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-[2px] font-semibold bg-red-100 text-red-800">
                      Revoked
                    </span>
                  ) : null}
                  {rec.openedAt ? (
                    <span className="text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-[2px] font-semibold bg-emerald-100 text-emerald-800">
                      Opened
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-[var(--ink-muted)]">
                  {rec.roleOrTitle || "Contributor"} · {rec.cardCount} cards
                  {rec.openedAt
                    ? ` · First opened ${new Date(rec.openedAt).toLocaleDateString()}`
                    : ""}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  href={`/admin/recipients/${rec.id}`}
                  className="px-3.5 py-2 rounded-[3px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-xs font-medium"
                >
                  Open Studio →
                </Link>
                <button
                  type="button"
                  disabled={busyId === rec.id}
                  onClick={() => handleTokenAction(rec, "regenerate")}
                  className="px-3 py-2 rounded-[3px] border border-[var(--hairline)] bg-[var(--paper-cream)] text-xs font-medium text-[var(--ink-charcoal)] hover:border-[var(--postal-blue)]/50 cursor-pointer"
                >
                  Regenerate Link
                </button>
                {!rec.isRevoked ? (
                  <button
                    type="button"
                    disabled={busyId === rec.id}
                    onClick={() => handleTokenAction(rec, "revoke")}
                    className="px-3 py-2 rounded-[3px] border border-[var(--hairline)] text-xs text-[var(--terracotta-deep)] hover:border-[var(--terracotta)]/50 cursor-pointer"
                  >
                    Revoke
                  </button>
                ) : null}
                {confirmDeleteId === rec.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busyId === rec.id}
                      onClick={() => handleDeleteRecipient(rec.id)}
                      className="px-2.5 py-2 rounded-[3px] bg-[var(--terracotta)] text-[var(--paper-ivory)] text-xs font-medium cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2 py-2 text-xs text-[var(--ink-muted)] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(rec.id)}
                    className="px-2.5 py-2 rounded-[3px] border border-[var(--hairline)] text-xs text-[var(--ink-muted)] hover:text-[var(--terracotta-deep)] cursor-pointer"
                  >
                    Delete
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
