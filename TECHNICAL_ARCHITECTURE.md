# Technical Architecture — PivotNPress Letters

## 1. High-Level System Architecture
The application uses **Next.js App Router** (TypeScript strict mode) backed by **Supabase** (PostgreSQL, Auth, Private Storage) and deployed on **Vercel**.

```
Recipient ──▶ Unique Secret Link (/l/[token]) ──▶ Next.js Server
                                                      │
                  ┌───────────────────────────────────┴───────────────────────────────────┐
                  ▼                                                                       ▼
     Token Validation (SHA-256)                                              Envelope & Card Experience
                  │                                                                       │
                  ▼                                                                       ▼
           Letter Service ◀── Admin Dashboard ◀── Admin Auth (Supabase)        Story / Card Export (PNG)
                  │
                  ├──▶ Supabase PostgreSQL (RLS enabled)
                  └──▶ Private Image Storage (Signed URLs)
```

---

## 2. Database Schema & Relationships (Supabase PostgreSQL)
See [DATABASE_SCHEMA.md](file:///d:/Letter/DATABASE_SCHEMA.md) and [001_initial_schema.sql](file:///d:/Letter/supabase/migrations/001_initial_schema.sql) for the full version-controlled schema, `status` (`draft`/`published`) gates, `token_expires_at`, indexes, triggers, and RLS policies.

---

## 3. Token-Based Security & Access Control
See [SECURITY_SPECIFICATION.md](file:///d:/Letter/SECURITY_SPECIFICATION.md) for the complete specification covering 256-bit token hashing, `src/proxy.ts` + `requireAdmin()` route protection, RLS isolation, private storage signed URLs, and privacy-respecting `opened_at` tracking.

---

## 4. Story & Card Export Architecture

### Capabilities
1. **Individual Card Export**: Exports the currently viewed card as a crisp PNG (e.g., 1080×1350 or 2× card dimensions) with ivory paper texture and PivotNPress postmark.
2. **Instagram Story Export (1080×1920)**: Renders a dedicated, off-screen 1080×1920 editorial Story template featuring:
   - Warm ivory stationery background & subtle paper grain
   - PivotNPress First Anniversary header & postmark
   - Selected card content (quote, text excerpt, or framed photo + caption)
   - Recipient name / role attribution

### Rendering Pipeline
- Uses `html-to-image` (`toPng`) on a dedicated, off-screen fixed-dimension DOM node (`1080px × 1920px` for Story; fixed aspect for individual card).
- Awaits `document.fonts.ready` and image `decode()` before capture to guarantee custom serif/handwritten fonts and photos render cleanly.
- Triggers browser download (and Web Share API `navigator.share({ files })` on supported mobile browsers where available).

---

## 5. Technical Risks & Performance Considerations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| **CORS / Tainted Canvas on Export** | Signed Supabase image URLs could fail `html-to-image` capture. | Fetch/proxy or set `crossOrigin="anonymous"` with proper bucket CORS headers, or inline image as data URL during export. |
| **Font Flashing / Missing Fonts in PNG** | Exported Story falls back to system font. | Await `document.fonts.ready` before `toPng()` and embed font CSS cleanly. |
| **Mobile Animation Jank** | Envelope 3D flap + paper shadows drop frames on low-end phones. | Animate only GPU-composited `transform` and `opacity`; use lightweight SVG noise; respect `reducedMotion="user"`. |
| **Lost Raw Token** | Admin cannot recover a previously generated link. | Clear UI notice on creation + instant one-click "Regenerate Link" action. |
| **Large Unoptimized Photos** | Slow mobile recipient load times. | Enforce client/server image size limits and serve appropriately sized images. |


---

## 6. Deployment & Indexing Controls (Vercel)
- `/l/[token]`, `/admin/**`, and `/api/**` are excluded from indexing via `src/app/robots.ts` and `robots: { index: false, follow: false, nocache: true }` page metadata.
- Production builds use Next.js 16 App Router (`cacheComponents: true`) with `<Suspense>` boundaries around dynamic token loading.
