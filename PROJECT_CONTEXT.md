# PivotNPress — Letters From The First Year: Product Requirements & Design Specification

## 1. Product Vision & Locked Decisions
**PivotNPress — Letters From The First Year** is a personalized digital correspondence application celebrating the first anniversary of PivotNPress, a football content creation platform.

### Locked Product Decisions
- **Visual Direction**: Realistic physical correspondence and stationery (warm ivory paper, subtle textures, natural folds, handwritten details, postal stamps, postmarks).
- **Envelope**: One envelope per recipient.
- **Contents**: Multiple physical-looking letter cards inside the envelope.
- **Interaction**: Circular queue — clicking/tapping the front card moves it to the back.
- **Sharing**: Individual card exports and 1080×1920 Instagram Story generation.
- **Recipient Access**: Unique secret link without login (`/l/[token]`).
- **Administration**: Private authenticated creator dashboard (`/admin`).
- **Media**: Optional photographs and captions on cards.

---

## 2. Comprehensive Product Requirements (PRD)

### Functional Requirements
| ID | Requirement | Priority |
| --- | --- | --- |
| FR-01 | Creator authenticates via private login (`/admin/login`) to access the dashboard. | P0 |
| FR-02 | Creator can create, edit, list, and delete independent letter collections. | P0 |
| FR-03 | Creator can add, edit, and delete recipients within a collection, each receiving one envelope. | P0 |
| FR-04 | System generates a unique, cryptographically random secret link per recipient, storing only its hash. | P0 |
| FR-05 | Creator can revoke or regenerate a recipient's secret link at any time. | P0 |
| FR-06 | Creator can compose and reorder multiple cards per recipient (`text`, `image`, `quote`). | P0 |
| FR-07 | Creator can upload optional photographs (private storage) with captions for image cards. | P0 |
| FR-08 | Recipient opens `/l/[token]` without login, seeing a personalized sealed envelope. | P0 |
| FR-09 | Recipient triggers an animated envelope opening sequence to reveal their card stack. | P0 |
| FR-10 | Recipient navigates cards in a circular queue (front card moves to back on click/tap/swipe/key). | P0 |
| FR-11 | Recipient can export an individual card or generate a 1080×1920 Instagram Story PNG. | P1 |

### Non-Functional Requirements
- **Mobile-First**: Designed for 375px–430px viewports first, scaling gracefully to tablet/desktop.
- **Accessibility**: Full keyboard navigation (`Enter`/`Space` to open, `ArrowRight`/`ArrowLeft` or `Space` to cycle cards), ARIA live regions for card position, and `prefers-reduced-motion` support.
- **Performance**: GPU-composited animations (`transform`, `opacity`), optimized image delivery, fast initial load.
- **Security**: Zero exposure of service-role credentials; server-side token validation; private media storage via signed URLs.

---

## 3. User Journeys

### Creator Journey
1. **Sign In**: Creator visits `/admin/login` and authenticates via Supabase Auth.
2. **Manage Collections**: Creator views existing collections or creates a new one (e.g., *"Letters From The First Year"*).
3. **Add Recipient**: Creator adds a recipient (Name, Role/Title, Salutation, Signature). The system generates a one-time secret URL and displays it for copying.
4. **Compose Cards**: Creator adds ordered cards (`text`, `image` + optional photo upload + caption, `quote`), previews the correspondence, and saves.
5. **Distribute & Manage**: Creator shares the private link directly. If a link is leaked or needs replacement, creator clicks **Revoke** or **Regenerate** (invalidating the previous token immediately).

### Recipient Journey
1. **Arrival**: Recipient opens their unique `/l/[token]` link on mobile or desktop.
   - *Error State*: If token is invalid or revoked, a calm stationery-styled notice explains the letter is unavailable.
2. **Sealed Envelope**: Recipient sees a textured ivory envelope addressed to them in handwritten script, with a PivotNPress postal stamp and postmark.
3. **Opening Sequence**: Recipient taps/clicks the wax/postal seal (or "Open Letter" button). The seal releases, the top flap lifts, and the card stack emerges smoothly.
4. **Reading the Stack**: Recipient reads the front card and taps/clicks it (or uses swipe/keyboard) to cycle it to the back of the circular queue.
5. **Keepsake Export**: Recipient taps "Save Card" or "Create Instagram Story" to download a crisp PNG keepsake (individual card or 1080×1920 Story).

---

## 4. Envelope Interaction & Animation States

All animations are powered by `motion` wrapped in `<MotionConfig reducedMotion="user">`.

| State | Visual & Spatial Behavior | Trigger | Reduced-Motion Behavior |
| --- | --- | --- | --- |
| `sealed` | Envelope centered on desk surface; subtle paper shadow; recipient name in handwritten script; terracotta/blue seal pulsing gently on hover/focus. | Initial load | Static envelope, no idle pulse. |
| `unsealing` | Seal breaks/fades (`scale: 0.9, opacity: 0`, ~220ms). | Click/tap/Enter on seal | Instant opacity crossfade. |
| `flap_open` | Top triangular flap rotates open (`rotateX: -180deg`, ~450ms, ease-out) revealing inner lining. | Auto after `unsealing` | Instant state switch. |
| `emerging` | Card stack slides upward out of the envelope pocket (`y: 40 -> 0`, ~400ms) while envelope recedes/fades beneath. | Auto after `flap_open` | Simple 150ms fade-in of card stack. |
| `reading` | Interactive circular card stack is active and centered; subtle "Card X of Y" indicator and export controls visible. | Auto after `emerging` | Same interactive state. |

---

## 5. Card Types & Reusable Components

### Card Types
1. **`text` Card**: Editorial serif body copy, optional title, optional handwritten salutation (card 0) or signature (final card).
2. **`image` Card**: Framed photograph with subtle paper border/mount, paired with a handwritten or editorial caption below.
3. **`quote` Card**: Centered pull-quote in larger editorial serif with subtle quotation mark ornament and attribution caption.

### Reusable Component Architecture
- `LetterCardFrame`: Shared ivory paper card shell (subtle grain texture, hairline border, realistic layered shadow, consistent padding and aspect ratio).
- `PostalStamp` & `Postmark`: Reusable SVG stationery ornaments (PivotNPress 1st Anniversary postmark, muted postal blue & terracotta stamp).
- `CardStack`: Circular queue controller managing `activeIndex`, `cards.length`, click-to-advance (`(activeIndex + 1) % cards.length`), depth-offset transforms for background cards, and keyboard/swipe handlers.
- `TextCardContent`, `ImageCardContent`, `QuoteCardContent`: Pure presentational renderers inside `LetterCardFrame`.

---

## 6. Design Tokens, Typography & Responsive Layout

### Color Tokens
- `--paper-ivory`: `#FAF6EE` (primary card & envelope surface)
- `--paper-cream`: `#F2EAE0` (desk/background surface, inner envelope)
- `--postal-blue`: `#3B5875` (primary accent, postmarks, secondary actions)
- `--postal-blue-deep`: `#2A4056` (hover/active states)
- `--terracotta`: `#C8644B` (wax seal, anniversary stamp accent)
- `--ink-charcoal`: `#23201D` (primary readable body text, >= 12:1 contrast on ivory)
- `--ink-muted`: `#6E675F` (captions, card counters, metadata)
- `--hairline`: `#E2D9CC` (card borders, subtle dividers)

### Typography
- **Editorial Serif** (`--font-serif`): `Cormorant Garamond` or `Newsreader` — headings, letter body, quotes.
- **Handwritten Script** (`--font-hand`): `Caveat` — recipient name on envelope, salutations, signatures, photo captions.
- **UI Sans** (`--font-sans`): `Plus Jakarta Sans` or `Inter` — subtle controls, buttons, admin forms.

### Responsive Layout Rules
- **Mobile (`< 640px`)**: Full-bleed desk padding (`16px`), card stack max-width `100%` (`min-height: 440px`), thumb-reachable bottom action bar for counter & export.
- **Tablet & Desktop (`>= 640px`)**: Centered stage (`max-width: 520px` for envelope/cards), generous breathing room, subtle keyboard hint below stack.

---

## 7. Unresolved Decisions (For Confirmation Before Later Phases)
1. **Creator Auth Method**: Email + password vs. magic link in Supabase Auth for `/admin/login` (defaulting to email + password for instant local/production access).
2. **Story Template Style**: Single curated 1080×1920 PivotNPress Anniversary template vs. selectable light/blue paper variants (Phase 1/3 can start with one signature template).
3. **Open Tracking**: Whether `opened_at` should record only the first open timestamp (recommended, privacy-respecting) or full view counts.
