# Security Specification — PivotNPress Letters

## 1. Recipient Token Security
- **Generation**: `generateRecipientToken()` in `src/lib/crypto.ts` generates 32 cryptographically random bytes (`256-bit` entropy) encoded as `base64url`.
- **Storage**: Only `SHA-256` hex digests (`hashRecipientToken`) are stored in `recipients.token_hash`. Raw tokens are never stored in the database or logged.
- **One-Time Reveal**: Raw tokens are returned only in the admin creation/regeneration API response (`POST /api/admin/recipients/[id]/token`).
- **Validation**: `loadRecipientLetterByToken()` in `src/services/letter-service.ts` validates token format, hashes the token, and enforces:
  1. Matching `token_hash` exists
  2. `is_revoked === false`
  3. `token_expires_at` is null or in the future
  4. `recipient.status === 'published'` AND `collection.status === 'published'`
- **Enumeration Prevention**: All invalid, malformed, expired, revoked, and draft states return `null` and render the identical `<LetterUnavailable />` response.
- **Revocation & Regeneration**:
  - Revoking sets `is_revoked = true`.
  - Regenerating overwrites `token_hash` with a new 256-bit token hash and sets `is_revoked = false`, immediately invalidating the previous token.

## 2. Row Level Security (RLS) & Database Isolation
- RLS is enabled on `collections`, `recipients`, and `cards`.
- All privileges on `collections`, `recipients`, and `cards` are revoked from the `anon` role. Anonymous users cannot query tables directly or enumerate collections.
- Authenticated creator access requires `auth.uid() IS NOT NULL` (with public signups disabled in Supabase Auth so only the creator account exists).
- Server-side recipient reads use `createSupabaseAdminClient()` (`SUPABASE_SERVICE_ROLE_KEY`, isolated via `import "server-only"`) and return only the validated recipient's own cards.

## 3. Admin Authentication & Route Protection
- Email/password authentication via Supabase Auth (`POST /api/admin/auth/login`, `POST /api/admin/auth/logout`, `GET /api/admin/auth/session`).
- `src/proxy.ts` enforces session checks across `/admin/:path*` and `/api/admin/:path*` (excluding `/admin/login` and `/api/admin/auth/login`), returning HTTP `401` for unauthenticated API calls.
- Every admin API route additionally calls `requireAdmin()` on the server and never trusts client-supplied collection/recipient IDs as authorization.

## 4. Private Media Storage
- `letter-images` bucket is `public = false` with a 5 MB file limit and MIME allowlist (`image/jpeg`, `image/png`, `image/webp`).
- `buildSafeImagePath()` strips path traversal (`path.basename`) and scopes files to `collections/{collectionId}/recipients/{recipientId}/{uuid}.{ext}`.
- Recipients only receive short-lived server-generated signed URLs (`DEFAULT_SIGNED_URL_TTL_SECONDS = 3600`).

## 5. Privacy-Respecting First-Open Tracking
- `loadRecipientLetterByToken()` records `opened_at` only when `recipient.opened_at === null`, using `.is("opened_at", null)` in PostgreSQL so repeated openings never overwrite the first timestamp.


## 6. Search Engine & Export Privacy (Phase 5)
- `src/app/robots.ts` disallows `/l/`, `/admin/`, and `/api/` from all crawlers.
- `src/app/l/[token]/page.tsx` and `src/app/admin/layout.tsx` set `robots: { index: false, follow: false, nocache: true }`.
- Export canvases (`StoryExportCanvas`, `IndividualCardExportCanvas`, `ExportStudioModal`) never read `window.location` or embed recipient tokens.
- Verified `.next/static/**/*.js` contains `0` occurrences of `SUPABASE_SERVICE_ROLE_KEY`.
