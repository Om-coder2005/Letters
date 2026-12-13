"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { OneTimeLinkBanner } from "@/components/admin/OneTimeLinkBanner";
import type { AdminRecipientSummary } from "@/types/admin";

interface AdminDashboardClientProps {
  initialPeople: AdminRecipientSummary[];
  supabaseConfigured: boolean;
}

export function AdminDashboardClient({
  initialPeople,
  supabaseConfigured,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [people, setPeople] = useState<AdminRecipientSummary[]>(initialPeople);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [revealedLink, setRevealedLink] = useState<{
    recipientName: string;
    rawToken: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAddPerson(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;

    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/admin/recipients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmed,
          status: "draft",
        }),
      });

      const data = (await res.json()) as {
        recipient?: AdminRecipientSummary;
        rawToken?: string;
        error?: string;
      };

      if (!res.ok || !data.recipient) {
        setError(data.error ?? "Could not add person.");
        return;
      }

      setNewName("");
      router.push(`/admin/recipients/${data.recipient.id}`);
    } catch {
      setError("Network error while adding person.");
    } finally {
      setCreating(false);
    }
  }

  async function handleTokenAction(
    person: AdminRecipientSummary,
    action: "regenerate" | "revoke"
  ) {
    setError(null);
    setBusyId(person.id);
    try {
      const res = await fetch(`/api/admin/recipients/${person.id}/token`, {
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
        setPeople((prev) =>
          prev.map((p) => (p.id === person.id ? { ...p, isRevoked: true } : p))
        );
      } else if (data.rawToken) {
        setPeople((prev) =>
          prev.map((p) =>
            p.id === person.id ? { ...p, isRevoked: false } : p
          )
        );
        setRevealedLink({
          recipientName: person.name,
          rawToken: data.rawToken,
        });
      }
    } catch {
      setError("Network error while updating link.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/recipients/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Failed to delete person.");
        return;
      }
      setPeople((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-7">
      <div>
        <p className="text-[11px] tracking-[0.18em] uppercase text-[var(--postal-blue)] font-semibold">
          PivotNPress · Year One
        </p>
        <h1 className="font-serif text-3xl text-[var(--ink-charcoal)] font-medium mt-1">
          Your people, your notes.
        </h1>
        <p className="text-sm text-[var(--ink-muted)] mt-1">
          Add someone’s name, write one or more notes for them, and share their
          private link.
        </p>
      </div>

      {!supabaseConfigured ? (
        <div className="rounded-[6px] border border-[var(--terracotta)]/40 bg-[var(--paper-ivory)] p-5 text-sm text-[var(--ink-charcoal)]">
          <p className="font-semibold text-[var(--terracotta-deep)]">
            Live Database Not Configured
          </p>
          <p className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed">
            Configure <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and your server-only
            Supabase service key in <code>.env.local</code> and apply{" "}
            <code>supabase/migrations/001_initial_schema.sql</code>.
          </p>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-[4px] border border-[var(--terracotta)]/50 bg-[var(--terracotta)]/10 px-4 py-3 text-xs text-[var(--terracotta-deep)]"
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

      {/* Simple Add Person Form */}
      <form
        onSubmit={handleAddPerson}
        className="rounded-[6px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <input
          type="text"
          required
          disabled={!supabaseConfigured || creating}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Enter a person's name (e.g. Alex Mercer)"
          aria-label="Person's name"
          className="flex-1 rounded-[4px] border border-[var(--hairline)] bg-white/85 px-3.5 py-2.5 text-sm text-[var(--ink-charcoal)] focus:border-[var(--postal-blue)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!supabaseConfigured || creating || !newName.trim()}
          className="px-5 py-2.5 rounded-[4px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-sm font-medium shrink-0 disabled:opacity-50 cursor-pointer"
        >
          {creating ? "Creating…" : "Add & Write Notes →"}
        </button>
      </form>

      {/* People List */}
      {people.length === 0 ? (
        <div className="rounded-[6px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-10 text-center space-y-2">
          <p className="font-serif text-xl text-[var(--ink-charcoal)]">
            No one added yet
          </p>
          <p className="text-xs text-[var(--ink-muted)]">
            Enter a name above to write your first personal note.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {people.map((person) => (
            <article
              key={person.id}
              className="rounded-[6px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-serif text-xl font-medium text-[var(--ink-charcoal)]">
                    {person.name}
                  </h2>
                  <span
                    className={`text-[10px] tracking-[0.12em] uppercase px-2 py-0.5 rounded-[3px] font-semibold ${
                      person.status === "published"
                        ? "bg-[var(--postal-blue)]/15 text-[var(--postal-blue)]"
                        : "bg-[var(--terracotta)]/15 text-[var(--terracotta-deep)]"
                    }`}
                  >
                    {person.status}
                  </span>
                  {person.isRevoked ? (
                    <span className="text-[10px] tracking-[0.12em] uppercase px-2 py-0.5 rounded-[3px] font-semibold bg-red-100 text-red-800">
                      Link Revoked
                    </span>
                  ) : null}
                  {person.openedAt ? (
                    <span className="text-[10px] tracking-[0.12em] uppercase px-2 py-0.5 rounded-[3px] font-semibold bg-emerald-100 text-emerald-800">
                      Read
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-[var(--ink-muted)]">
                  {person.cardCount} {person.cardCount === 1 ? "note" : "notes"}
                  {person.openedAt
                    ? ` · First opened ${new Date(person.openedAt).toLocaleDateString()}`
                    : ""}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  href={`/admin/recipients/${person.id}`}
                  className="px-3.5 py-2 rounded-[4px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-xs font-medium"
                >
                  Edit Notes →
                </Link>
                <button
                  type="button"
                  disabled={busyId === person.id}
                  onClick={() => handleTokenAction(person, "regenerate")}
                  className="px-3 py-2 rounded-[4px] border border-[var(--hairline)] bg-[var(--paper-cream)] text-xs font-medium text-[var(--ink-charcoal)] hover:border-[var(--postal-blue)]/40 cursor-pointer"
                >
                  New Link
                </button>
                {!person.isRevoked ? (
                  <button
                    type="button"
                    disabled={busyId === person.id}
                    onClick={() => handleTokenAction(person, "revoke")}
                    className="px-3 py-2 rounded-[4px] border border-[var(--hairline)] text-xs text-[var(--terracotta-deep)] cursor-pointer"
                  >
                    Revoke
                  </button>
                ) : null}
                {confirmDeleteId === person.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busyId === person.id}
                      onClick={() => handleDelete(person.id)}
                      className="px-2.5 py-2 rounded-[4px] bg-[var(--terracotta)] text-[var(--paper-ivory)] text-xs font-medium cursor-pointer"
                    >
                      Confirm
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
                    onClick={() => setConfirmDeleteId(person.id)}
                    className="px-2.5 py-2 rounded-[4px] border border-[var(--hairline)] text-xs text-[var(--ink-muted)] hover:text-[var(--terracotta-deep)] cursor-pointer"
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
