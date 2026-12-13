# Implementation Roadmap — PivotNPress Letters

Each phase includes clear scope, testable acceptance criteria, testing, a verification report, and documentation updates.

---

## Phase 0: Product Definition & Architecture (Current)
- **Scope**: PRD, user journeys, envelope & card specs, design tokens, DB schema, token security, export architecture, risks, and roadmap.
- **Status**: Complete (awaiting approval to begin Phase 1).

---

## Phase 1: Interactive Recipient Experience Prototype
**Status**: Complete — `tsc --noEmit`, `eslint`, `next build`, and full Playwright Chromium QA across `1440×900`, `768×1024`, and `390×844` passed with 0 console/page errors.

**Scope**:
- Initialize Next.js App Router project with strict TypeScript, Tailwind CSS, and `motion`.
- Configure correspondence design tokens (warm ivory, muted postal blue, terracotta, paper texture, serif/handwritten/sans typography).
- Build reusable stationery components: `LetterCardFrame`, `PostalStamp`, `Postmark`, `Envelope`, and `CardStack` (circular queue: clicking front card moves it to the back).
- Support `text`, `image` (with caption), and `quote` card types using curated mock correspondence data on a prototype route (`/l/demo` or `/`).
- Implement `prefers-reduced-motion` support, keyboard navigation, and mobile-first responsiveness.

**Testable Acceptance Criteria**:
1. `tsc --noEmit` and `npm run build` succeed with zero errors.
2. Envelope transitions cleanly through `sealed` -> `unsealing` -> `flap_open` -> `emerging` -> `reading`.
3. Clicking/tapping the front card moves it to the back of the circular queue and updates the card counter.
4. All 3 card types (`text`, `image`, `quote`) render cleanly on mobile (375px) and desktop viewports.
5. Reduced-motion mode disables non-essential motion while preserving full functionality.

---

## Phase 2: Backend, Database & Token Security Layer
**Status**: Complete (code, SQL migration, auth foundation, and 11/11 automated security tests passed; live Supabase execution awaits project `.env.local` credentials).

**Scope**:
- Set up Supabase PostgreSQL migration (`collections`, `recipients`, `cards`), RLS policies, and private `letter-images` storage bucket.
- Implement `src/lib/crypto.ts` (256-bit token generation + SHA-256 hashing), `src/lib/validators.ts` (Zod schemas), and `src/services/letter-service.ts`.
- Wire `/l/[token]` to server-side token validation, `opened_at` recording, signed image URL generation, and graceful invalid/revoked states.
- Add unit tests for crypto, validators, and service logic.

**Testable Acceptance Criteria**:
1. Unit tests pass for token hashing, validation schemas, and circular/order logic.
2. Valid token renders recipient's personalized envelope and cards from Supabase.
3. Invalid or revoked token renders the correspondence-styled unavailable state without leaking data.
4. No service-role key is exposed in client bundles.

---

## Phase 3: Private Admin Dashboard
**Status**: Complete (UI, API routes, live preview, image upload, and 12/12 automated security/auth tests passed; live Supabase DB/Storage integration awaits `.env.local` credentials).

**Scope**:
- Implement Supabase Auth (`/admin/login`) and server-side protection (`middleware.ts` + `requireAdmin()`).
- Build Admin UI for managing Collections, Recipients (one-time link copy, revoke, regenerate), and Cards (`text`, `image` with private storage upload, `quote`, reordering).
- Include explicit loading, error, and empty states.

**Testable Acceptance Criteria**:
1. Unauthenticated requests to `/admin` and `/api/admin/*` are blocked.
2. Creator can create a collection, add a recipient, copy their secret link, add/reorder all 3 card types, and revoke/regenerate the link.

---

## Phase 4: Story & Individual Card Export + Production Polish
**Status**: Complete — `ExportStudioModal`, `1080×1920` Instagram Story PNG export, `1080×1350` Individual Card PNG export, font/CORS-safe image inlining, and mobile Web Share support verified in Playwright; live Supabase DB/Storage integration awaits `.env.local` credentials.

**Scope**:
- Implement `StoryExporter` (1080×1920 PNG) and individual card PNG export using `html-to-image`.
- Handle font readiness, CORS/signed-image inlining, and mobile download/share.
- End-to-end verification, accessibility audit, and Vercel deployment readiness.

**Testable Acceptance Criteria**:
1. Exported Story PNG measures exactly 1080×1920 with custom fonts and images intact.
2. Individual card export produces a clean, sharp PNG.
3. Full end-to-end journey passes verification on mobile and desktop viewports.


---

## Phase 5: Live Integration, Security QA & Deployment
**Status**: Pre-live hardening & automated audit complete (`14/14` security tests, `robots.txt` + `noindex`, clean `.next/static` bundle scan, `tsc --noEmit`, `eslint`, `next build`). Live Supabase DB/Auth/Storage E2E execution awaits `.env.local` credentials.
