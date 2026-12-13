# PivotNPress Letters — Project Context (Updated)

> See [PRODUCT_DIRECTION_RESET.md](file:///d:/Letter/PRODUCT_DIRECTION_RESET.md) for the full audit and transition plan from the earlier formal-envelope prototype to the corrected personal note-sharing product.

## 1. Product Vision
**PivotNPress Letters** is a simple, friendly, personal note-sharing website celebrating the first anniversary of **PivotNPress**, a football content creator page.

The creator writes personal notes for individuals who were part of the first-year journey:
- Enter a person's name
- Write one or more personal notes for them
- Optionally upload an image
- Generate one unique private link per person and send it to them

Each recipient opens their private link (no login required), reads their personal notes directly, and can download or share any note as a **1080×1920 Instagram Story** image.

## 2. Core Product Principles
- **Warm, informal, personal**: Feels like receiving a thoughtful message from a friend—not a formal postal letter or corporate SaaS app.
- **Minimal creation friction**: Fast, intuitive workflow for a non-technical creator.
- **Restrained presentation**: Clean typography, warm ivory/cream palette (`#FAF6EE`, `#F2EAE0`, `#3B5875`, `#C8644B`, `#23201D`), and zero unnecessary animations or envelope ceremonies.

## 3. Engineering & Security Principles
- **Token Security**: 256-bit random tokens stored only as SHA-256 hashes; revocation and regeneration supported.
- **Server-Side Isolation**: RLS enabled on all tables with zero `anon` access; `SUPABASE_SERVICE_ROLE_KEY` strictly server-only.
- **Private Media**: Images stored in private `letter-images` bucket and served via short-lived signed URLs.
- **Privacy**: `robots.txt` and `noindex` block search engines from `/l/*` and `/admin/*`; write-once `opened_at` tracking.
