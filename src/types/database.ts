import type { CardType } from "@/types/letter";

export type PublishStatus = "draft" | "published";

export interface CollectionRow {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  status: PublishStatus;
  postmark_date: string;
  postmark_location: string;
  created_at: string;
  updated_at: string;
}

export interface RecipientRow {
  id: string;
  collection_id: string;
  name: string;
  role_or_title: string;
  envelope_note: string;
  salutation: string;
  signature: string;
  status: PublishStatus;
  token_hash: string;
  token_expires_at: string | null;
  is_revoked: boolean;
  opened_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CardRow {
  id: string;
  recipient_id: string;
  order_index: number;
  type: CardType;
  title: string;
  body: string;
  caption: string | null;
  image_path: string | null;
  is_closing: boolean;
  created_at: string;
  updated_at: string;
}
