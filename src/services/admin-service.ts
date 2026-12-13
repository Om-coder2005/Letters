import "server-only";

import { generateRecipientToken, hashRecipientToken } from "@/lib/crypto";
import { createSignedImageUrl } from "@/lib/storage";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  AdminActivityItem,
  AdminCardItem,
  AdminCollectionSummary,
  AdminRecipientDetail,
  AdminRecipientSummary,
} from "@/types/admin";
import type {
  CardRow,
  CollectionRow,
  PublishStatus,
  RecipientRow,
} from "@/types/database";
import type { CardType } from "@/types/letter";

function mapRecipientSummary(
  row: RecipientRow,
  cardCount: number
): AdminRecipientSummary {
  // Never include token_hash in any admin DTO
  return {
    id: row.id,
    collectionId: row.collection_id,
    name: row.name,
    roleOrTitle: row.role_or_title,
    envelopeNote: row.envelope_note,
    salutation: row.salutation,
    signature: row.signature,
    status: row.status,
    isRevoked: row.is_revoked,
    openedAt: row.opened_at,
    cardCount,
    updatedAt: row.updated_at,
  };
}

export async function ensureDefaultCollection(): Promise<CollectionRow> {
  const supabase = createSupabaseAdminClient();
  const { data: existing } = await supabase
    .from("collections")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle<CollectionRow>();

  if (existing) {
    if (existing.status !== "published") {
      const { data: published } = await supabase
        .from("collections")
        .update({ status: "published" })
        .eq("id", existing.id)
        .select("*")
        .single<CollectionRow>();
      if (published) return published;
    }
    return existing;
  }

  return createCollection({
    title: "PivotNPress — Year One",
    slug: "pivotnpress-year-one",
    description: "Personal first-anniversary notes from PivotNPress.",
    status: "published",
    postmarkDate: "YEAR 01",
    postmarkLocation: "PIVOTNPRESS",
  });
}

export async function listAllPeople(): Promise<AdminRecipientSummary[]> {
  const supabase = createSupabaseAdminClient();
  const { data: recipients } = await supabase
    .from("recipients")
    .select("*")
    .order("updated_at", { ascending: false })
    .returns<RecipientRow[]>();

  const recList = recipients ?? [];
  const recIds = recList.map((r) => r.id);

  let cardCounts = new Map<string, number>();
  if (recIds.length > 0) {
    const { data: cards } = await supabase
      .from("cards")
      .select("recipient_id")
      .in("recipient_id", recIds)
      .returns<Array<{ recipient_id: string }>>();

    cardCounts = (cards ?? []).reduce((map, row) => {
      map.set(row.recipient_id, (map.get(row.recipient_id) ?? 0) + 1);
      return map;
    }, new Map<string, number>());
  }

  return recList.map((r) => mapRecipientSummary(r, cardCounts.get(r.id) ?? 0));
}

export async function getDashboardOverview(): Promise<{
  collections: AdminCollectionSummary[];
  recentActivity: AdminActivityItem[];
}> {
  const supabase = createSupabaseAdminClient();

  const [{ data: collections }, { data: recipients }] = await Promise.all([
    supabase
      .from("collections")
      .select("*")
      .order("updated_at", { ascending: false })
      .returns<CollectionRow[]>(),
    supabase
      .from("recipients")
      .select("*")
      .order("updated_at", { ascending: false })
      .returns<RecipientRow[]>(),
  ]);

  const colList = collections ?? [];
  const recList = recipients ?? [];

  const summaries: AdminCollectionSummary[] = colList.map((col) => {
    const colRecipients = recList.filter((r) => r.collection_id === col.id);
    return {
      id: col.id,
      title: col.title,
      slug: col.slug,
      description: col.description,
      status: col.status,
      postmarkDate: col.postmark_date,
      postmarkLocation: col.postmark_location,
      recipientCount: colRecipients.length,
      publishedRecipientCount: colRecipients.filter(
        (r) => r.status === "published"
      ).length,
      draftRecipientCount: colRecipients.filter((r) => r.status === "draft")
        .length,
      openedCount: colRecipients.filter((r) => Boolean(r.opened_at)).length,
      updatedAt: col.updated_at,
    };
  });

  const colTitleById = new Map(colList.map((c) => [c.id, c.title]));
  const recentActivity: AdminActivityItem[] = recList
    .slice(0, 8)
    .map((rec) => ({
      id: rec.id,
      type: rec.opened_at ? "opened" : "updated",
      recipientName: rec.name,
      collectionTitle: colTitleById.get(rec.collection_id) ?? "Collection",
      timestamp: rec.opened_at ?? rec.updated_at,
    }));

  return { collections: summaries, recentActivity };
}

export async function createCollection(input: {
  title: string;
  slug: string;
  description?: string | null;
  status: PublishStatus;
  postmarkDate: string;
  postmarkLocation: string;
}): Promise<CollectionRow> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("collections")
    .insert({
      title: input.title,
      slug: input.slug,
      description: input.description ?? null,
      status: input.status,
      postmark_date: input.postmarkDate,
      postmark_location: input.postmarkLocation,
    })
    .select("*")
    .single<CollectionRow>();

  if (error || !data) {
    throw new Error(error?.message ?? "Failed to create collection.");
  }

  return data;
}

export async function updateCollection(
  id: string,
  input: Partial<{
    title: string;
    slug: string;
    description: string | null;
    status: PublishStatus;
    postmarkDate: string;
    postmarkLocation: string;
  }>
): Promise<CollectionRow | null> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("collections")
    .update({
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.slug !== undefined ? { slug: input.slug } : {}),
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.postmarkDate !== undefined
        ? { postmark_date: input.postmarkDate }
        : {}),
      ...(input.postmarkLocation !== undefined
        ? { postmark_location: input.postmarkLocation }
        : {}),
    })
    .eq("id", id)
    .select("*")
    .maybeSingle<CollectionRow>();

  if (error) {
    throw new Error(error.message);
  }
  return data;
}

export async function deleteCollection(id: string): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("collections").delete().eq("id", id);
  return !error;
}

export async function getCollectionWithRecipients(collectionId: string): Promise<{
  collection: CollectionRow;
  recipients: AdminRecipientSummary[];
} | null> {
  const supabase = createSupabaseAdminClient();
  const { data: collection, error } = await supabase
    .from("collections")
    .select("*")
    .eq("id", collectionId)
    .maybeSingle<CollectionRow>();

  if (error || !collection) {
    return null;
  }

  const { data: recipients } = await supabase
    .from("recipients")
    .select("*")
    .eq("collection_id", collectionId)
    .order("created_at", { ascending: false })
    .returns<RecipientRow[]>();

  const recList = recipients ?? [];
  const recIds = recList.map((r) => r.id);

  let cardCounts = new Map<string, number>();
  if (recIds.length > 0) {
    const { data: cards } = await supabase
      .from("cards")
      .select("recipient_id")
      .in("recipient_id", recIds)
      .returns<Array<{ recipient_id: string }>>();

    cardCounts = (cards ?? []).reduce((map, row) => {
      map.set(row.recipient_id, (map.get(row.recipient_id) ?? 0) + 1);
      return map;
    }, new Map<string, number>());
  }

  return {
    collection,
    recipients: recList.map((r) =>
      mapRecipientSummary(r, cardCounts.get(r.id) ?? 0)
    ),
  };
}

export async function createRecipientWithToken(input: {
  collectionId?: string;
  name: string;
  roleOrTitle?: string;
  envelopeNote?: string;
  salutation?: string;
  signature?: string;
  status: PublishStatus;
  tokenExpiresAt?: string | null;
}): Promise<{ recipient: AdminRecipientSummary; rawToken: string }> {
  const resolvedCollectionId =
    input.collectionId ?? (await ensureDefaultCollection()).id;
  const firstName = input.name.trim().split(/\s+/)[0] || input.name.trim();
  const rawToken = generateRecipientToken();
  const tokenHash = hashRecipientToken(rawToken);

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("recipients")
    .insert({
      collection_id: resolvedCollectionId,
      name: input.name.trim(),
      role_or_title: input.roleOrTitle ?? "",
      envelope_note: input.envelopeNote ?? "",
      salutation: input.salutation ?? `Hey ${firstName},`,
      signature: input.signature ?? "— PivotNPress",
      status: input.status,
      token_hash: tokenHash,
      token_expires_at: input.tokenExpiresAt ?? null,
    })
    .select("*")
    .single<RecipientRow>();

  if (error || !data) {
    throw new Error(error?.message ?? "Failed to create recipient.");
  }

  return {
    recipient: mapRecipientSummary(data, 0),
    rawToken,
  };
}

export async function getRecipientDetail(
  recipientId: string
): Promise<AdminRecipientDetail | null> {
  const supabase = createSupabaseAdminClient();
  const { data: recipient, error } = await supabase
    .from("recipients")
    .select("*")
    .eq("id", recipientId)
    .maybeSingle<RecipientRow>();

  if (error || !recipient) {
    return null;
  }

  const [{ data: collection }, { data: cardRows }] = await Promise.all([
    supabase
      .from("collections")
      .select("*")
      .eq("id", recipient.collection_id)
      .maybeSingle<CollectionRow>(),
    supabase
      .from("cards")
      .select("*")
      .eq("recipient_id", recipient.id)
      .order("order_index", { ascending: true })
      .returns<CardRow[]>(),
  ]);

  if (!collection) {
    return null;
  }

  const cards: AdminCardItem[] = await Promise.all(
    (cardRows ?? []).map(async (c) => ({
      id: c.id,
      recipientId: c.recipient_id,
      orderIndex: c.order_index,
      type: c.type,
      title: c.title,
      body: c.body,
      caption: c.caption,
      imagePath: c.image_path,
      signedImageUrl: c.image_path
        ? await createSignedImageUrl(c.image_path)
        : null,
      isClosing: c.is_closing,
    }))
  );

  return {
    recipient: mapRecipientSummary(recipient, cards.length),
    collection: {
      id: collection.id,
      title: collection.title,
      status: collection.status,
      postmarkDate: collection.postmark_date,
      postmarkLocation: collection.postmark_location,
    },
    cards,
  };
}

export async function updateRecipient(
  recipientId: string,
  input: Partial<{
    name: string;
    roleOrTitle: string;
    envelopeNote: string;
    salutation: string;
    signature: string;
    status: PublishStatus;
  }>
): Promise<AdminRecipientSummary | null> {
  const supabase = createSupabaseAdminClient();

  if (input.status === "published") {
    const { count } = await supabase
      .from("cards")
      .select("id", { count: "exact", head: true })
      .eq("recipient_id", recipientId);

    if (!count || count < 1) {
      throw new Error(
        "Add at least one note before publishing."
      );
    }

    // Ensure parent collection is published so the recipient link works immediately
    const { data: recRow } = await supabase
      .from("recipients")
      .select("collection_id")
      .eq("id", recipientId)
      .maybeSingle<{ collection_id: string }>();

    if (recRow?.collection_id) {
      await supabase
        .from("collections")
        .update({ status: "published" })
        .eq("id", recRow.collection_id)
        .eq("status", "draft");
    }
  }

  const { data, error } = await supabase
    .from("recipients")
    .update({
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.roleOrTitle !== undefined
        ? { role_or_title: input.roleOrTitle }
        : {}),
      ...(input.envelopeNote !== undefined
        ? { envelope_note: input.envelopeNote }
        : {}),
      ...(input.salutation !== undefined
        ? { salutation: input.salutation }
        : {}),
      ...(input.signature !== undefined ? { signature: input.signature } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
    })
    .eq("id", recipientId)
    .select("*")
    .maybeSingle<RecipientRow>();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    return null;
  }

  const { count } = await supabase
    .from("cards")
    .select("id", { count: "exact", head: true })
    .eq("recipient_id", recipientId);

  return mapRecipientSummary(data, count ?? 0);
}

export async function deleteRecipient(recipientId: string): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("recipients")
    .delete()
    .eq("id", recipientId);
  return !error;
}

export async function createCard(input: {
  recipientId: string;
  orderIndex: number;
  type: CardType;
  title: string;
  body: string;
  caption?: string | null;
  imagePath?: string | null;
  isClosing: boolean;
}): Promise<AdminCardItem> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("cards")
    .insert({
      recipient_id: input.recipientId,
      order_index: input.orderIndex,
      type: input.type,
      title: input.title,
      body: input.body,
      caption: input.caption ?? null,
      image_path: input.imagePath ?? null,
      is_closing: input.isClosing,
    })
    .select("*")
    .single<CardRow>();

  if (error || !data) {
    throw new Error(error?.message ?? "Failed to create card.");
  }

  return {
    id: data.id,
    recipientId: data.recipient_id,
    orderIndex: data.order_index,
    type: data.type,
    title: data.title,
    body: data.body,
    caption: data.caption,
    imagePath: data.image_path,
    signedImageUrl: data.image_path
      ? await createSignedImageUrl(data.image_path)
      : null,
    isClosing: data.is_closing,
  };
}

export async function updateCard(
  cardId: string,
  input: Partial<{
    type: CardType;
    title: string;
    body: string;
    caption: string | null;
    imagePath: string | null;
    isClosing: boolean;
  }>
): Promise<AdminCardItem | null> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("cards")
    .update({
      ...(input.type !== undefined ? { type: input.type } : {}),
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.body !== undefined ? { body: input.body } : {}),
      ...(input.caption !== undefined ? { caption: input.caption } : {}),
      ...(input.imagePath !== undefined ? { image_path: input.imagePath } : {}),
      ...(input.isClosing !== undefined ? { is_closing: input.isClosing } : {}),
    })
    .eq("id", cardId)
    .select("*")
    .maybeSingle<CardRow>();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    return null;
  }

  return {
    id: data.id,
    recipientId: data.recipient_id,
    orderIndex: data.order_index,
    type: data.type,
    title: data.title,
    body: data.body,
    caption: data.caption,
    imagePath: data.image_path,
    signedImageUrl: data.image_path
      ? await createSignedImageUrl(data.image_path)
      : null,
    isClosing: data.is_closing,
  };
}

export async function deleteCard(cardId: string): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  const { data: existing } = await supabase
    .from("cards")
    .select("recipient_id")
    .eq("id", cardId)
    .maybeSingle<{ recipient_id: string }>();

  const { error } = await supabase.from("cards").delete().eq("id", cardId);
  if (error) return false;

  if (existing?.recipient_id) {
    const { data: remaining } = await supabase
      .from("cards")
      .select("id")
      .eq("recipient_id", existing.recipient_id)
      .order("order_index", { ascending: true })
      .returns<Array<{ id: string }>>();

    if (remaining && remaining.length > 0) {
      await reorderCards(
        existing.recipient_id,
        remaining.map((c) => c.id)
      );
    }
  }

  return true;
}

export async function reorderCards(
  recipientId: string,
  orderedCardIds: string[]
): Promise<boolean> {
  const supabase = createSupabaseAdminClient();

  // Two-phase offset avoids UNIQUE(recipient_id, order_index) collisions during swap
  for (let i = 0; i < orderedCardIds.length; i++) {
    const { error } = await supabase
      .from("cards")
      .update({ order_index: 1000 + i })
      .eq("id", orderedCardIds[i])
      .eq("recipient_id", recipientId);
    if (error) throw new Error(error.message);
  }

  for (let i = 0; i < orderedCardIds.length; i++) {
    const { error } = await supabase
      .from("cards")
      .update({ order_index: i })
      .eq("id", orderedCardIds[i])
      .eq("recipient_id", recipientId);
    if (error) throw new Error(error.message);
  }

  return true;
}
