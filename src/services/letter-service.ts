import "server-only";

import {
  generateRecipientToken,
  hashRecipientToken,
  isValidTokenFormat,
} from "@/lib/crypto";
import { createSignedImageUrl } from "@/lib/storage";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { CardRow, CollectionRow, RecipientRow } from "@/types/database";
import type { RecipientLetter } from "@/types/letter";

export interface RecipientWithCollection {
  recipient: RecipientRow;
  collection: CollectionRow;
}

export interface LetterRepository {
  findRecipientByTokenHash(
    tokenHash: string
  ): Promise<RecipientWithCollection | null>;
  findCardsByRecipientId(recipientId: string): Promise<CardRow[]>;
  recordFirstOpen(recipientId: string, openedAtIso: string): Promise<void>;
  signImageUrl(imagePath: string): Promise<string | null>;
  updateRecipientTokenHash(params: {
    recipientId: string;
    tokenHash: string;
    isRevoked: boolean;
    tokenExpiresAt?: string | null;
  }): Promise<boolean>;
  revokeRecipient(recipientId: string): Promise<boolean>;
}

export function createSupabaseLetterRepository(): LetterRepository {
  return {
    async findRecipientByTokenHash(tokenHash: string) {
      const supabase = createSupabaseAdminClient();
      const { data: recipient, error } = await supabase
        .from("recipients")
        .select("*")
        .eq("token_hash", tokenHash)
        .maybeSingle<RecipientRow>();

      if (error || !recipient) {
        return null;
      }

      const { data: collection, error: colError } = await supabase
        .from("collections")
        .select("*")
        .eq("id", recipient.collection_id)
        .maybeSingle<CollectionRow>();

      if (colError || !collection) {
        return null;
      }

      return { recipient, collection };
    },

    async findCardsByRecipientId(recipientId: string) {
      const supabase = createSupabaseAdminClient();
      const { data, error } = await supabase
        .from("cards")
        .select("*")
        .eq("recipient_id", recipientId)
        .order("order_index", { ascending: true })
        .returns<CardRow[]>();

      if (error || !data) {
        return [];
      }

      return data;
    },

    async recordFirstOpen(recipientId: string, openedAtIso: string) {
      const supabase = createSupabaseAdminClient();
      await supabase
        .from("recipients")
        .update({ opened_at: openedAtIso })
        .eq("id", recipientId)
        .is("opened_at", null);
    },

    async signImageUrl(imagePath: string) {
      return createSignedImageUrl(imagePath);
    },

    async updateRecipientTokenHash({
      recipientId,
      tokenHash,
      isRevoked,
      tokenExpiresAt,
    }) {
      const supabase = createSupabaseAdminClient();
      const { data, error } = await supabase
        .from("recipients")
        .update({
          token_hash: tokenHash,
          is_revoked: isRevoked,
          token_expires_at: tokenExpiresAt ?? null,
        })
        .eq("id", recipientId)
        .select("id")
        .maybeSingle();

      return !error && Boolean(data);
    },

    async revokeRecipient(recipientId: string) {
      const supabase = createSupabaseAdminClient();
      const { data, error } = await supabase
        .from("recipients")
        .update({ is_revoked: true })
        .eq("id", recipientId)
        .select("id")
        .maybeSingle();

      return !error && Boolean(data);
    },
  };
}

/**
 * Validates a recipient's raw secret token, enforces published/non-revoked/non-expired
 * checks, records privacy-respecting first-open timestamp, and hydrates signed media URLs.
 * Returns null for all invalid states to prevent recipient enumeration.
 */
export async function loadRecipientLetterByToken(
  rawToken: string,
  repo: LetterRepository = createSupabaseLetterRepository(),
  now: Date = new Date()
): Promise<RecipientLetter | null> {
  if (!isValidTokenFormat(rawToken)) {
    return null;
  }

  const tokenHash = hashRecipientToken(rawToken);
  const record = await repo.findRecipientByTokenHash(tokenHash);

  if (!record) {
    return null;
  }

  const { recipient, collection } = record;

  if (recipient.is_revoked) {
    return null;
  }

  if (
    recipient.token_expires_at &&
    new Date(recipient.token_expires_at).getTime() <= now.getTime()
  ) {
    return null;
  }

  if (recipient.status !== "published" || collection.status !== "published") {
    return null;
  }

  if (!recipient.opened_at) {
    await repo.recordFirstOpen(recipient.id, now.toISOString());
  }

  const cardRows = await repo.findCardsByRecipientId(recipient.id);

  const cards = await Promise.all(
    cardRows.map(async (card) => {
      const signedUrl = card.image_path
        ? await repo.signImageUrl(card.image_path)
        : undefined;

      return {
        id: card.id,
        orderIndex: card.order_index,
        type: card.type,
        title: card.title,
        body: card.body,
        caption: card.caption ?? undefined,
        imageUrl: signedUrl ?? undefined,
        isClosing: card.is_closing,
      };
    })
  );

  return {
    id: recipient.id,
    collectionTitle: collection.title,
    recipientName: recipient.name,
    recipientRole: recipient.role_or_title,
    envelopeNote: recipient.envelope_note,
    salutation: recipient.salutation,
    signature: recipient.signature,
    postmarkDate: collection.postmark_date,
    postmarkLocation: collection.postmark_location,
    cards,
  };
}

export async function regenerateRecipientToken(
  recipientId: string,
  expiresAt: string | null = null,
  repo: LetterRepository = createSupabaseLetterRepository()
): Promise<{ rawToken: string } | null> {
  const rawToken = generateRecipientToken();
  const tokenHash = hashRecipientToken(rawToken);

  const updated = await repo.updateRecipientTokenHash({
    recipientId,
    tokenHash,
    isRevoked: false,
    tokenExpiresAt: expiresAt,
  });

  if (!updated) {
    return null;
  }

  return { rawToken };
}

export async function revokeRecipientToken(
  recipientId: string,
  repo: LetterRepository = createSupabaseLetterRepository()
): Promise<boolean> {
  return repo.revokeRecipient(recipientId);
}
