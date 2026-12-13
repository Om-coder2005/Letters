"use client";

import Link from "next/link";
import { useState } from "react";
import type {
  AdminActivityItem,
  AdminCollectionSummary,
} from "@/types/admin";

interface AdminDashboardClientProps {
  initialCollections: AdminCollectionSummary[];
  initialActivity: AdminActivityItem[];
  supabaseConfigured: boolean;
}

export function AdminDashboardClient({
  initialCollections,
  initialActivity,
  supabaseConfigured,
}: AdminDashboardClientProps) {
  const [collections, setCollections] =
    useState<AdminCollectionSummary[]>(initialCollections);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [postmarkDate, setPostmarkDate] = useState("DEC 09 · YR 01");
  const [postmarkLocation, setPostmarkLocation] = useState("PIVOTNPRESS POST");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const totalRecipients = collections.reduce(
    (sum, c) => sum + c.recipientCount,
    0
  );
  const totalPublished = collections.reduce(
    (sum, c) => sum + c.publishedRecipientCount,
    0
  );
  const totalDrafts = collections.reduce(
    (sum, c) => sum + c.draftRecipientCount,
    0
  );

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slug || slug === slugify(title)) {
      setSlug(slugify(val));
    }
  }

  async function handleCreateCollection(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          description: description || null,
          status: "draft",
          postmarkDate,
          postmarkLocation,
        }),
      });

      const data = (await res.json()) as {
        collection?: {
          id: string;
          title: string;
          slug: string;
          description: string | null;
          status: "draft" | "published";
          postmark_date: string;
          postmark_location: string;
          updated_at: string;
        };
        error?: string;
      };

      if (!res.ok || !data.collection) {
        setError(data.error ?? "Failed to create collection.");
        return;
      }

      const created = data.collection;
      setCollections((prev) => [
        {
          id: created.id,
          title: created.title,
          slug: created.slug,
          description: created.description,
          status: created.status,
          postmarkDate: created.postmark_date,
          postmarkLocation: created.postmark_location,
          recipientCount: 0,
          publishedRecipientCount: 0,
          draftRecipientCount: 0,
          openedCount: 0,
          updatedAt: created.updated_at,
        },
        ...prev,
      ]);

      setTitle("");
      setSlug("");
      setDescription("");
      setShowCreateForm(false);
    } catch {
      setError("Network error while creating collection.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteCollection(id: string) {
    setError(null);
    const res = await fetch(`/api/admin/collections/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setError(data.error ?? "Failed to delete collection.");
      return;
    }
    setCollections((prev) => prev.filter((c) => c.id !== id));
    setConfirmDeleteId(null);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Top Intro & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.2em] uppercase text-[var(--postal-blue)] font-semibold">
            PivotNPress · First Anniversary
          </p>
          <h1 className="font-serif text-3xl text-[var(--ink-charcoal)] font-medium mt-1">
            Letter Collections
          </h1>
          <p className="text-sm text-[var(--ink-muted)] mt-1">
            Compose personalized envelopes, manage recipient links, and track
            first openings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/l/demo"
            target="_blank"
            className="px-3.5 py-2 rounded-[3px] border border-[var(--hairline)] bg-[var(--paper-ivory)] text-xs font-medium text-[var(--ink-charcoal)] hover:border-[var(--postal-blue)]/50 transition-colors"
          >
            Preview Demo Envelope ↗
          </Link>
          <button
            type="button"
            disabled={!supabaseConfigured}
            onClick={() => setShowCreateForm((v) => !v)}
            className="px-4 py-2 rounded-[3px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer"
          >
            {showCreateForm ? "Cancel" : "+ New Collection"}
          </button>
        </div>
      </div>

      {!supabaseConfigured ? (
        <div className="rounded-[4px] border border-[var(--terracotta)]/40 bg-[var(--paper-ivory)] p-5 text-sm text-[var(--ink-charcoal)]">
          <p className="font-semibold text-[var(--terracotta-deep)]">
            Live Database Not Configured
          </p>
          <p className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed">
            Configure <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and your server-only
            Supabase service key in <code>.env.local</code>{" "}
            and apply <code>supabase/migrations/001_initial_schema.sql</code> to
            create and publish live collections.
          </p>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-[3px] border border-[var(--terracotta)]/50 bg-[var(--terracotta)]/10 px-4 py-3 text-xs text-[var(--terracotta-deep)]"
        >
          {error}
        </div>
      ) : null}

      {/* Summary Metrics */}
      <section
        aria-label="Correspondence overview"
        className="grid grid-cols-2 sm:grid-cols-4 gap-4"
      >
        <MetricCard label="Collections" value={collections.length} />
        <MetricCard label="Total Recipients" value={totalRecipients} />
        <MetricCard label="Published Letters" value={totalPublished} accent="blue" />
        <MetricCard label="Draft Letters" value={totalDrafts} accent="terracotta" />
      </section>

      {/* New Collection Form */}
      {showCreateForm ? (
        <form
          onSubmit={handleCreateCollection}
          className="rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] paper-shadow p-6 space-y-4"
        >
          <h2 className="font-serif text-xl font-medium text-[var(--ink-charcoal)]">
            Create New Collection
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-charcoal)] mb-1">
                Collection Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Letters From The First Year"
                className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--ink-charcoal)] mb-1">
                Slug
              </label>
              <input
                type="text"
                required
                pattern="[a-z0-9-]+"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="letters-from-the-first-year"
                className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--ink-charcoal)] mb-1">
                Postmark Date
              </label>
              <input
                type="text"
                required
                value={postmarkDate}
                onChange={(e) => setPostmarkDate(e.target.value)}
                className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--ink-charcoal)] mb-1">
                Postmark Location
              </label>
              <input
                type="text"
                required
                value={postmarkLocation}
                onChange={(e) => setPostmarkLocation(e.target.value)}
                className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-charcoal)] mb-1">
              Description (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Internal note about this correspondence series…"
              className="w-full rounded-[3px] border border-[var(--hairline)] bg-white/80 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 rounded-[3px] border border-[var(--hairline)] text-xs font-medium text-[var(--ink-muted)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-[3px] bg-[var(--postal-blue)] text-[var(--paper-ivory)] text-xs font-medium disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Creating…" : "Create Collection"}
            </button>
          </div>
        </form>
      ) : null}

      {/* Main Content Grid: Collections + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-serif text-xl font-medium text-[var(--ink-charcoal)]">
            Your Collections
          </h2>

          {collections.length === 0 ? (
            <div className="rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-8 text-center space-y-2">
              <p className="font-serif text-lg text-[var(--ink-charcoal)]">
                No letter collections yet
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                Create your first collection to begin composing personalized
                letters.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {collections.map((col) => (
                <article
                  key={col.id}
                  className="rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="font-serif text-xl font-medium text-[var(--ink-charcoal)]">
                        {col.title}
                      </h3>
                      <span
                        className={`text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 rounded-[2px] font-semibold ${
                          col.status === "published"
                            ? "bg-[var(--postal-blue)]/15 text-[var(--postal-blue)]"
                            : "bg-[var(--terracotta)]/15 text-[var(--terracotta-deep)]"
                        }`}
                      >
                        {col.status}
                      </span>
                    </div>
                    {col.description ? (
                      <p className="text-xs text-[var(--ink-muted)]">
                        {col.description}
                      </p>
                    ) : null}
                    <p className="text-xs text-[var(--ink-muted)]">
                      {col.recipientCount} recipients ·{" "}
                      {col.publishedRecipientCount} published ·{" "}
                      {col.openedCount} opened
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/admin/collections/${col.id}`}
                      className="px-3.5 py-2 rounded-[3px] bg-[var(--postal-blue)] hover:bg-[var(--postal-blue-deep)] text-[var(--paper-ivory)] text-xs font-medium transition-colors"
                    >
                      Manage Recipients →
                    </Link>
                    {confirmDeleteId === col.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteCollection(col.id)}
                          className="px-2.5 py-2 rounded-[3px] bg-[var(--terracotta)] text-[var(--paper-ivory)] text-xs font-medium cursor-pointer"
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
                        onClick={() => setConfirmDeleteId(col.id)}
                        className="px-2.5 py-2 rounded-[3px] border border-[var(--hairline)] text-xs text-[var(--ink-muted)] hover:text-[var(--terracotta-deep)] hover:border-[var(--terracotta)]/40 cursor-pointer"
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

        {/* Recent Activity */}
        <aside className="rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-5 space-y-4">
          <h2 className="font-serif text-lg font-medium text-[var(--ink-charcoal)]">
            Recent Activity
          </h2>
          {initialActivity.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)]">
              Activity will appear here as recipients are added and letters are
              opened.
            </p>
          ) : (
            <ul className="space-y-3">
              {initialActivity.map((item) => (
                <li
                  key={item.id}
                  className="border-b border-[var(--hairline)]/60 pb-2.5 last:border-0 last:pb-0 text-xs"
                >
                  <p className="font-medium text-[var(--ink-charcoal)]">
                    {item.recipientName}{" "}
                    <span className="font-normal text-[var(--ink-muted)]">
                      {item.type === "opened"
                        ? "opened their letter"
                        : "updated"}
                    </span>
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                    {item.collectionTitle} ·{" "}
                    {new Date(item.timestamp).toLocaleDateString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: "blue" | "terracotta";
}) {
  const valueColor =
    accent === "blue"
      ? "text-[var(--postal-blue)]"
      : accent === "terracotta"
        ? "text-[var(--terracotta)]"
        : "text-[var(--ink-charcoal)]";

  return (
    <div className="rounded-[4px] bg-[var(--paper-ivory)] border border-[var(--hairline)] p-4">
      <p className="text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
        {label}
      </p>
      <p className={`font-serif text-3xl font-medium mt-1 ${valueColor}`}>
        {value}
      </p>
    </div>
  );
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
