# Product Direction Reset — PivotNPress Letters

## 1. Original Product Vision (Superseded)
The Phase 0–4 implementation treated PivotNPress Letters as a formal physical correspondence simulator:
- Multi-stage 3D envelope opening (`sealed → unsealing → flap_open → emerging → reading`)
- Postal stamps, cancellation postmarks, wax seals, salutations, signatures, and "Correspondence Desk" terminology
- Multi-level admin hierarchy requiring the creator to configure collections (with URL slugs and postmark metadata), then recipients (with role/title, envelope note, salutation, signature), then individual cards

## 2. Corrected Product Vision
**PivotNPress Letters** is a simple, friendly, personal note-sharing website celebrating the first anniversary of **PivotNPress** (a football content creator page).

The experience should feel like receiving a thoughtful personal message from a friend:
- **Warm, informal, personal**: No formal letter-writing jargon, no postal stamps, no elaborate envelope-opening ceremony.
- **Effortless creation**: Enter a person's name → write one or more personal notes → optionally attach a photo → get one unique private link to send them.
- **Simple reading & sharing**: The recipient opens their private link, reads their personal notes right away, and can download any note as a **1080×1920 Instagram Story** image or share it directly to Instagram on mobile.

## 3. Actual User Journeys

### Creator Journey (Simplified)
1. **Sign In**: Creator logs into `/admin/login` (email + password via Supabase Auth).
2. **People & Notes List (`/admin`)**: Creator sees all people they've written notes for, with quick status (`Draft` / `Published` / `Opened`) and a **"+ Add Person"** button.
3. **Compose Notes (`/admin/people/[id]` or `/admin/recipients/[id]`)**:
   - Enter/edit the person's **Name** (plus optional short subtitle/role).
   - Add one or more **Notes** (message text + optional uploaded photo).
   - Toggle **Draft / Published** and copy their **one unique private link** (`/l/<token>`), with options to **Revoke** or **Regenerate**.

### Recipient Journey (Direct & Friendly)
1. **Open Link (`/l/[token]`)**: Recipient taps their private link—no login required.
2. **Read Notes**: Opens directly to a warm, personal greeting (*"Hey Alex — thanks for being part of PivotNPress's first year"*) and their personal notes (clean card/note view with simple next/previous navigation if multiple notes exist).
3. **Save / Share Story**: Recipient taps **"Share to Instagram Story"** (or **"Download Story Image"**) on any note to export a clean **1080×1920** PNG or invoke native mobile share.

## 4. Features to Retain
- **Database & Schema (`001_initial_schema.sql`)**: `collections` → `recipients` → `cards` already supports multiple ordered notes per recipient (`cards.order_index`), optional images (`cards.image_path`), and one unique hashed token per recipient (`recipients.token_hash`).
- **Token Security (`src/lib/crypto.ts`, `src/services/letter-service.ts`)**: 256-bit random tokens, SHA-256 hashing, server-side validation, revocation, regeneration, enumeration prevention, and write-once `opened_at`.
- **Auth & RLS (`src/proxy.ts`, `src/lib/auth.ts`, `src/lib/api-helpers.ts`)**: Supabase Auth, `requireAdmin()`, `ensureAdminApiReady()`, RLS revoking `anon` access, and `robots.ts` / `noindex` protection.
- **Private Storage (`src/lib/storage.ts`)**: `letter-images` private bucket, MIME/size validation, path-traversal protection, and short-lived signed URLs.
- **Export Pipeline (`src/lib/export-png.ts`)**: `document.fonts.ready`, image `decode()`, CORS data-URL inlining, `1080×1920` PNG rendering, download, and native mobile `navigator.share({ files })`.
- **Automated Security Tests (`tests/security.test.mts`)**: All 14 security & privacy tests.

## 5. Features to Simplify
- **Admin Dashboard (`/admin`)**: Remove mandatory collection/slug/postmark creation screens from the primary flow. Auto-use a default *"First Anniversary"* collection in the backend so `/admin` opens directly to a **People & Notes** list.
- **Note Editor**: Combine recipient name + note list on one clean screen; remove required `salutation`, `signature`, `envelope_note`, and `postmark` inputs from the UI (populate sensible defaults in the API if needed by existing NOT NULL columns).
- **Recipient View (`/l/[token]`)**: Replace the multi-stage envelope animation with a direct, warm note-reading view (simple next/previous or clean stacked note cards).
- **Story Export (`StoryExportCanvas.tsx`)**: Keep warm ivory/cream colors and typography, but remove formal postmarks/stamps and replace formal letter framing with a clean, shareable PivotNPress Year One note card.
- **Public Landing Page (`/`)**: Keep simple, friendly, and aligned with personal notes rather than formal postal correspondence.

## 6. Features to Remove
- **Envelope & Postal UI Components**: `Envelope.tsx`, `EnvelopeFlap.tsx`, `EnvelopeAnimation.tsx`, `useEnvelopeState.ts`, `PostalStamp.tsx`, `Postmark.tsx`.
- **Formal Terminology**: Remove references to *"Correspondence Desk"*, *"Prepared For"*, *"Salutation"*, *"Signature"*, *"Postmark"*, and *"Close Envelope"* from user-facing UI.
- **Over-engineered Export Variants**: Keep Story export (`1080×1920`) as the primary sharing format (optionally keeping clean note PNG download without postal branding toggles).

## 7. Revised Route Structure
- `/` — Simple, warm PivotNPress Year One intro page with link to `/l/demo` (sample note) and `/admin/login`.
- `/l/[token]` — Direct recipient note-reading & Story-sharing experience (`/l/demo` for public sample).
- `/admin/login` — Creator email/password sign-in.
- `/admin` — Simplified Creator Studio: **People & Notes** list + quick **"+ Add Person"** flow.
- `/admin/recipients/[id]` — Single-screen **Person & Notes Editor** (name, notes, optional photo upload, publish toggle, private link copy/revoke/regenerate).
- *(Existing `/admin/collections/[id]` and `/api/admin/**` routes can remain intact or redirect cleanly so nothing breaks.)*

## 8. Revised Interface Architecture
- **Shared Theme**: Warm ivory (`#FAF6EE`), cream (`#F2EAE0`), muted blue (`#3B5875`), terracotta (`#C8644B`), charcoal (`#23201D`), `Newsreader` + `Caveat` + `Plus Jakarta Sans`—applied cleanly without postal/envelope skeuomorphism.
- **Recipient Components**:
  - `NoteExperience` (replaces `EnvelopeAnimation` + `RecipientExperience` ceremony)
  - `NoteCard` + `NoteDeck` (reuses circular/step navigation logic from `useCircularCardQueue`, minus paper-envelope physics)
  - `StoryExportModal` (1080×1920 Instagram Story preview, download, and mobile share)
- **Admin Components**:
  - `PeopleListClient` (`/admin`)
  - `PersonNotesEditorClient` (`/admin/recipients/[id]`)

## 9. Database Changes
**No destructive schema changes required.**
- `public.cards` already supports **multiple ordered notes per recipient** (`recipient_id`, `order_index`, `type`, `title`, `body`, `caption`, `image_path`).
- `public.recipients` already supports **one unique private link per recipient** (`token_hash`, `is_revoked`, `opened_at`, `status`).
- Because `collections`, `recipients.salutation`, and `recipients.signature` currently have `NOT NULL` constraints in `001_initial_schema.sql`, the simplified admin service can automatically:
  1. Ensure a default *"PivotNPress — Year One"* collection exists and attach new recipients to it.
  2. Default `salutation` (`"Hey {name},"`) and `signature` (`"— PivotNPress"`) when creating/updating a person without forcing the creator to type them.

## 10. Security Requirements (Preserved Unchanged)
- 256-bit cryptographically random tokens; only SHA-256 `token_hash` stored in DB.
- Raw link displayed once on creation/regeneration; immediate invalidation on revoke/regenerate.
- RLS enabled on `collections`, `recipients`, `cards`; `anon` role has zero direct access.
- Private `letter-images` storage bucket with MIME/size validation and short-lived signed URLs.
- Server-only `SUPABASE_SERVICE_ROLE_KEY` (never in client bundles).
- `robots.ts` and `noindex` metadata on `/l/[token]` and `/admin`.

## 11. Implementation Sequence
1. **Step 1 — Backend Simplification Helper**: Add `ensureDefaultCollection()` and simplified `createPersonWithDefaultCollection()` in `admin-service.ts` (preserving all existing APIs & security).
2. **Step 2 — Simplified Admin UI**: Streamline `/admin` (`PeopleListClient`) and `/admin/recipients/[id]` (`PersonNotesEditorClient`) so creating a person, adding multiple notes/photos, publishing, and copying the link takes seconds.
3. **Step 3 — Direct Recipient UI**: Replace the envelope opening ceremony in `RecipientExperience` with a warm, direct note-reading view and clean `1080×1920` Story export (`StoryExportCanvas` without postal stamps/postmarks).
4. **Step 4 — Public Landing Page & Cleanup**: Update `/` copy to match personal notes, remove unused envelope/postal components once replaced, and run full `test:security`, `tsc`, `eslint`, `next build`, and Playwright verification.

## 12. Risks & Migration Considerations
- **Existing Live Data**: Any collections/recipients already created in Supabase during testing will remain 100% compatible because the database schema is unchanged.
- **NOT NULL Columns**: Simplifying the UI must still populate `salutation`, `signature`, `title`, and `collection_id` defaults on the server so PostgreSQL constraints are satisfied.
- **Export Continuity**: Removing postal ornaments from `StoryExportCanvas` must preserve exact `1080×1920` dimensions, `document.fonts.ready`, and CORS image inlining.
