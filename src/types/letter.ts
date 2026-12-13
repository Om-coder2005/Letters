export type CardType = "text" | "image" | "quote";

export interface LetterCard {
  id: string;
  orderIndex: number;
  type: CardType;
  title: string;
  body: string;
  caption?: string;
  imageUrl?: string;
  isClosing?: boolean;
}

export interface RecipientLetter {
  id: string;
  collectionTitle: string;
  recipientName: string;
  recipientRole: string;
  envelopeNote: string;
  salutation: string;
  signature: string;
  postmarkDate: string;
  postmarkLocation: string;
  cards: LetterCard[];
}

export type EnvelopePhase =
  | "sealed"
  | "unsealing"
  | "flap_open"
  | "emerging"
  | "reading";
