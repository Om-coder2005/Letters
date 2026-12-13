# Database Schema — PivotNPress Letters

Version-controlled migration: [001_initial_schema.sql](file:///d:/Letter/supabase/migrations/001_initial_schema.sql)

## Tables & Relationships

### `public.collections`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Collection identifier |
| `title` | `text` | `NOT NULL` | Display title |
| `slug` | `text` | `NOT NULL UNIQUE` | URL-safe slug |
| `description` | `text` | Nullable | Optional creator notes |
| `status` | `text` | `NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published'))` | Draft/published gate |
| `postmark_date` | `text` | `NOT NULL DEFAULT 'DEC 09 · YR 01'` | Envelope postmark date |
| `postmark_location` | `text` | `NOT NULL DEFAULT 'PIVOTNPRESS POST'` | Envelope postmark label |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Creation timestamp |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Auto-updated via trigger |

### `public.recipients`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Recipient identifier |
| `collection_id` | `uuid` | `NOT NULL REFERENCES collections(id) ON DELETE CASCADE` | Parent collection |
| `name` | `text` | `NOT NULL` | Addressee name |
| `role_or_title` | `text` | `NOT NULL DEFAULT ''` | Subtitle on envelope |
| `envelope_note` | `text` | `NOT NULL DEFAULT ''` | Short note on envelope |
| `salutation` | `text` | `NOT NULL` | Opening salutation |
| `signature` | `text` | `NOT NULL` | Closing signature |
| `status` | `text` | `NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published'))` | Draft/published gate |
| `token_hash` | `text` | `NOT NULL UNIQUE` | SHA-256 hex digest of 256-bit token |
| `token_expires_at` | `timestamptz` | Nullable | Optional expiry |
| `is_revoked` | `boolean` | `NOT NULL DEFAULT false` | Instant revocation flag |
| `opened_at` | `timestamptz` | Nullable | First-open timestamp (written once) |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Creation timestamp |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Auto-updated via trigger |

### `public.cards`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Card identifier |
| `recipient_id` | `uuid` | `NOT NULL REFERENCES recipients(id) ON DELETE CASCADE` | Owning recipient |
| `order_index` | `integer` | `NOT NULL CHECK (order_index >= 0)` | 0-based order (`UNIQUE (recipient_id, order_index)`) |
| `type` | `text` | `NOT NULL CHECK (type IN ('text', 'image', 'quote'))` | Card variant |
| `title` | `text` | `NOT NULL` | Card heading |
| `body` | `text` | `NOT NULL` | Card copy or quote |
| `caption` | `text` | Nullable | Photo caption or attribution |
| `image_path` | `text` | Nullable | Path in private `letter-images` bucket |
| `is_closing` | `boolean` | `NOT NULL DEFAULT false` | Closing card flag |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Creation timestamp |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Auto-updated via trigger |

## Indexes & Triggers
- `idx_collections_status` on `collections(status)`
- `idx_recipients_collection_id` on `recipients(collection_id)`
- `idx_recipients_status` on `recipients(status)`
- `idx_cards_recipient_order` on `cards(recipient_id, order_index)`
- `set_updated_at()` trigger attached to all three tables.

## Private Storage Bucket
- Bucket `letter-images` (`public = false`, `file_size_limit = 5242880` bytes, `allowed_mime_types = ['image/jpeg', 'image/png', 'image/webp']`).
