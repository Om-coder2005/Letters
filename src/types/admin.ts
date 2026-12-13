import type { PublishStatus } from "@/types/database";
import type { CardType } from "@/types/letter";

export interface AdminCollectionSummary {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  status: PublishStatus;
  postmarkDate: string;
  postmarkLocation: string;
  recipientCount: number;
  publishedRecipientCount: number;
  draftRecipientCount: number;
  openedCount: number;
  updatedAt: string;
}

export interface AdminRecipientSummary {
  id: string;
  collectionId: string;
  name: string;
  roleOrTitle: string;
  envelopeNote: string;
  salutation: string;
  signature: string;
  status: PublishStatus;
  isRevoked: boolean;
  openedAt: string | null;
  cardCount: number;
  updatedAt: string;
}

export interface AdminCardItem {
  id: string;
  recipientId: string;
  orderIndex: number;
  type: CardType;
  title: string;
  body: string;
  caption: string | null;
  imagePath: string | null;
  signedImageUrl: string | null;
  isClosing: boolean;
}

export interface AdminRecipientDetail {
  recipient: AdminRecipientSummary;
  collection: {
    id: string;
    title: string;
    status: PublishStatus;
    postmarkDate: string;
    postmarkLocation: string;
  };
  cards: AdminCardItem[];
}

export interface AdminActivityItem {
  id: string;
  type: "opened" | "updated";
  recipientName: string;
  collectionTitle: string;
  timestamp: string;
}
