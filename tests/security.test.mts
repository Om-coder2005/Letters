import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  generateRecipientToken,
  hashRecipientToken,
  isValidTokenFormat,
} from "@/lib/crypto";
import { buildSafeImagePath, validateImageUpload } from "@/lib/storage";
import {
  loadRecipientLetterByToken,
  regenerateRecipientToken,
  revokeRecipientToken,
  type LetterRepository,
} from "@/services/letter-service";
import type { CardRow, CollectionRow, RecipientRow } from "@/types/database";

function createInMemoryRepo() {
  const collections: CollectionRow[] = [
    {
      id: "11111111-1111-4111-8111-111111111111",
      title: "Letters From The First Year",
      slug: "first-year",
      description: null,
      status: "published",
      postmark_date: "DEC 09 · YR 01",
      postmark_location: "PIVOTNPRESS POST",
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
    {
      id: "22222222-2222-4222-8222-222222222222",
      title: "Draft Collection",
      slug: "draft-collection",
      description: null,
      status: "draft",
      postmark_date: "DEC 09 · YR 01",
      postmark_location: "PIVOTNPRESS POST",
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
  ];

  const tokenA = generateRecipientToken();
  const tokenB = generateRecipientToken();
  const tokenDraft = generateRecipientToken();
  const tokenInDraftCollection = generateRecipientToken();

  const recipients: RecipientRow[] = [
    {
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      collection_id: collections[0].id,
      name: "Alex Mercer",
      role_or_title: "Contributor",
      envelope_note: "Note A",
      salutation: "Dear Alex,",
      signature: "PivotNPress",
      status: "published",
      token_hash: hashRecipientToken(tokenA),
      token_expires_at: null,
      is_revoked: false,
      opened_at: null,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
    {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      collection_id: collections[0].id,
      name: "Samira Patel",
      role_or_title: "Editor",
      envelope_note: "Note B",
      salutation: "Dear Samira,",
      signature: "PivotNPress",
      status: "published",
      token_hash: hashRecipientToken(tokenB),
      token_expires_at: null,
      is_revoked: false,
      opened_at: null,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
    {
      id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
      collection_id: collections[0].id,
      name: "Draft Recipient",
      role_or_title: "Writer",
      envelope_note: "Draft",
      salutation: "Dear Draft,",
      signature: "PivotNPress",
      status: "draft",
      token_hash: hashRecipientToken(tokenDraft),
      token_expires_at: null,
      is_revoked: false,
      opened_at: null,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
    {
      id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
      collection_id: collections[1].id,
      name: "Published Recipient In Draft Collection",
      role_or_title: "Writer",
      envelope_note: "Draft col",
      salutation: "Dear Test,",
      signature: "PivotNPress",
      status: "published",
      token_hash: hashRecipientToken(tokenInDraftCollection),
      token_expires_at: null,
      is_revoked: false,
      opened_at: null,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
  ];

  const cards: CardRow[] = [
    {
      id: "card-a-1",
      recipient_id: recipients[0].id,
      order_index: 0,
      type: "image",
      title: "Alex Memory",
      body: "Private memory for Alex only",
      caption: "Press Box",
      image_path: `collections/${collections[0].id}/recipients/${recipients[0].id}/photo.jpg`,
      is_closing: false,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
    {
      id: "card-b-1",
      recipient_id: recipients[1].id,
      order_index: 0,
      type: "text",
      title: "Samira Secret",
      body: "Private note for Samira only",
      caption: null,
      image_path: null,
      is_closing: false,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
  ];

  const repo: LetterRepository = {
    async findRecipientByTokenHash(tokenHash: string) {
      const recipient = recipients.find((r) => r.token_hash === tokenHash);
      if (!recipient) return null;
      const collection = collections.find((c) => c.id === recipient.collection_id);
      if (!collection) return null;
      return { recipient, collection };
    },
    async findCardsByRecipientId(recipientId: string) {
      return cards
        .filter((c) => c.recipient_id === recipientId)
        .sort((a, b) => a.order_index - b.order_index);
    },
    async recordFirstOpen(recipientId: string, openedAtIso: string) {
      const recipient = recipients.find((r) => r.id === recipientId);
      if (recipient && recipient.opened_at === null) {
        recipient.opened_at = openedAtIso;
      }
    },
    async signImageUrl(imagePath: string) {
      if (imagePath.includes("..")) return null;
      return `https://signed.example.local/${imagePath}?token=shortlived`;
    },
    async updateRecipientTokenHash({ recipientId, tokenHash, isRevoked, tokenExpiresAt }) {
      const recipient = recipients.find((r) => r.id === recipientId);
      if (!recipient) return false;
      recipient.token_hash = tokenHash;
      recipient.is_revoked = isRevoked;
      recipient.token_expires_at = tokenExpiresAt ?? null;
      return true;
    },
    async revokeRecipient(recipientId: string) {
      const recipient = recipients.find((r) => r.id === recipientId);
      if (!recipient) return false;
      recipient.is_revoked = true;
      return true;
    },
  };

  return {
    repo,
    recipients,
    tokens: { tokenA, tokenB, tokenDraft, tokenInDraftCollection },
  };
}

test("1. Token generation produces 256-bit URL-safe tokens and SHA-256 hashes", () => {
  const token = generateRecipientToken();
  assert.equal(isValidTokenFormat(token), true);
  assert.equal(Buffer.from(token, "base64url").length, 32);
  const hash = hashRecipientToken(token);
  assert.match(hash, /^[a-f0-9]{64}$/);
  assert.notEqual(hash, token);
});

test("2. Valid recipient token loads isolated letter and signed private image URL", async () => {
  const { repo, tokens } = createInMemoryRepo();
  const letter = await loadRecipientLetterByToken(tokens.tokenA, repo);
  assert.ok(letter);
  assert.equal(letter.recipientName, "Alex Mercer");
  assert.equal(letter.cards.length, 1);
  assert.match(letter.cards[0].imageUrl ?? "", /^https:\/\/signed\.example\.local\//);
});

test("3. Invalid or malformed token returns null without enumeration", async () => {
  const { repo } = createInMemoryRepo();
  assert.equal(await loadRecipientLetterByToken("short", repo), null);
  assert.equal(await loadRecipientLetterByToken(generateRecipientToken(), repo), null);
});

test("4. Revoked token is rejected immediately", async () => {
  const { repo, recipients, tokens } = createInMemoryRepo();
  const revoked = await revokeRecipientToken(recipients[0].id, repo);
  assert.equal(revoked, true);
  assert.equal(await loadRecipientLetterByToken(tokens.tokenA, repo), null);
});

test("5. Regenerating token invalidates previous token and activates new token", async () => {
  const { repo, recipients, tokens } = createInMemoryRepo();
  const regen = await regenerateRecipientToken(recipients[0].id, null, repo);
  assert.ok(regen);
  assert.notEqual(regen.rawToken, tokens.tokenA);
  assert.equal(await loadRecipientLetterByToken(tokens.tokenA, repo), null);
  const loaded = await loadRecipientLetterByToken(regen.rawToken, repo);
  assert.equal(loaded?.recipientName, "Alex Mercer");
});

test("6. Draft recipient and draft collection letters cannot be accessed", async () => {
  const { repo, tokens } = createInMemoryRepo();
  assert.equal(await loadRecipientLetterByToken(tokens.tokenDraft, repo), null);
  assert.equal(
    await loadRecipientLetterByToken(tokens.tokenInDraftCollection, repo),
    null
  );
});

test("7. Cross-recipient data isolation: Token A never sees Recipient B cards", async () => {
  const { repo, tokens } = createInMemoryRepo();
  const letterA = await loadRecipientLetterByToken(tokens.tokenA, repo);
  const letterB = await loadRecipientLetterByToken(tokens.tokenB, repo);
  assert.ok(letterA && letterB);
  assert.equal(letterA.cards[0].title, "Alex Memory");
  assert.equal(letterB.cards[0].title, "Samira Secret");
});

test("8. Privacy-respecting first-open timestamp is recorded once and never overwritten", async () => {
  const { repo, recipients, tokens } = createInMemoryRepo();
  const firstOpen = new Date("2026-12-10T10:00:00.000Z");
  const secondOpen = new Date("2026-12-11T15:30:00.000Z");

  await loadRecipientLetterByToken(tokens.tokenA, repo, firstOpen);
  assert.equal(recipients[0].opened_at, firstOpen.toISOString());

  await loadRecipientLetterByToken(tokens.tokenA, repo, secondOpen);
  assert.equal(recipients[0].opened_at, firstOpen.toISOString());
});

test("9. Upload validation rejects invalid MIME types and oversized files", () => {
  assert.equal(
    validateImageUpload("image/svg+xml", 1024, "evil.svg").success,
    false
  );
  assert.equal(
    validateImageUpload("application/pdf", 1024, "doc.pdf").success,
    false
  );
  assert.equal(
    validateImageUpload("image/jpeg", 6 * 1024 * 1024, "huge.jpg").success,
    false
  );
  assert.equal(
    validateImageUpload("image/webp", 500_000, "match.webp").success,
    true
  );

  const safePath = buildSafeImagePath(
    "../../11111111-1111-4111-8111-111111111111",
    "../aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "image/png"
  );
  assert.equal(safePath.includes(".."), false);
  assert.match(safePath, /^collections\/[^/]+\/recipients\/[^/]+\/[a-f0-9-]+\.png$/);
});

test("10. SQL migration enforces RLS, revokes anon access, and keeps storage bucket private", () => {
  const migrationSql = fs.readFileSync(
    path.join(process.cwd(), "supabase", "migrations", "001_initial_schema.sql"),
    "utf8"
  );
  assert.match(migrationSql, /ALTER TABLE public\.collections ENABLE ROW LEVEL SECURITY;/);
  assert.match(migrationSql, /ALTER TABLE public\.recipients ENABLE ROW LEVEL SECURITY;/);
  assert.match(migrationSql, /ALTER TABLE public\.cards ENABLE ROW LEVEL SECURITY;/);
  assert.match(migrationSql, /REVOKE ALL ON public\.collections FROM anon;/);
  assert.match(migrationSql, /REVOKE ALL ON public\.recipients FROM anon;/);
  assert.match(migrationSql, /REVOKE ALL ON public\.cards FROM anon;/);
  assert.match(migrationSql, /'letter-images',\s*'letter-images',\s*false,/);
});

test("11. Admin route proxy and auth guards protect /admin and /api/admin", () => {
  const proxySrc = fs.readFileSync(
    path.join(process.cwd(), "src", "proxy.ts"),
    "utf8"
  );
  const tokenRouteSrc = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "api", "admin", "recipients", "[id]", "token", "route.ts"),
    "utf8"
  );
  assert.match(proxySrc, /pathname\.startsWith\("\/admin"\)/);
  assert.match(proxySrc, /pathname\.startsWith\("\/api\/admin"\)/);
  assert.match(proxySrc, /status: 401/);
  assert.match(tokenRouteSrc, /await requireAdmin\(\)/);
});


test("12. All Phase 3 Admin API routes enforce ensureAdminApiReady() and never leak token_hash", () => {
  const adminRoutes = [
    "src/app/api/admin/collections/route.ts",
    "src/app/api/admin/collections/[id]/route.ts",
    "src/app/api/admin/recipients/route.ts",
    "src/app/api/admin/recipients/[id]/route.ts",
    "src/app/api/admin/recipients/[id]/cards/route.ts",
    "src/app/api/admin/cards/[id]/route.ts",
    "src/app/api/admin/media/upload/route.ts",
  ];

  for (const relPath of adminRoutes) {
    const src = fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
    assert.match(
      src,
      /ensureAdminApiReady\(\)/,
      `${relPath} must call ensureAdminApiReady()`
    );
  }

  const adminServiceSrc = fs.readFileSync(
    path.join(process.cwd(), "src", "services", "admin-service.ts"),
    "utf8"
  );
  assert.match(adminServiceSrc, /Never include token_hash in any admin DTO/);
  assert.match(
    adminServiceSrc,
    /Cannot publish a letter with zero cards/
  );
});


test("13. Search engine indexing is blocked for /l/, /admin/, and /api/", () => {
  const robotsSrc = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "robots.ts"),
    "utf8"
  );
  const recipientPageSrc = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "l", "[token]", "page.tsx"),
    "utf8"
  );
  const adminLayoutSrc = fs.readFileSync(
    path.join(process.cwd(), "src", "app", "admin", "layout.tsx"),
    "utf8"
  );

  assert.match(robotsSrc, /"\/l\/"/);
  assert.match(robotsSrc, /"\/admin\/"/);
  assert.match(robotsSrc, /"\/api\/"/);
  assert.match(recipientPageSrc, /index:\s*false/);
  assert.match(adminLayoutSrc, /index:\s*false/);
});

test("14. Export templates never embed links/tokens and service-role key stays server-only", () => {
  const exportFiles = [
    "src/components/export/ExportStudioModal.tsx",
    "src/components/export/StoryExportCanvas.tsx",
    "src/components/export/IndividualCardExportCanvas.tsx",
  ];
  for (const relPath of exportFiles) {
    const src = fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
    assert.equal(src.includes("window.location"), false, `${relPath} must not read window.location`);
    assert.equal(src.includes("rawToken"), false, `${relPath} must not reference rawToken`);
    assert.equal(src.includes("token_hash"), false, `${relPath} must not reference token_hash`);
  }

  const adminClientSrc = fs.readFileSync(
    path.join(process.cwd(), "src", "lib", "supabase", "admin.ts"),
    "utf8"
  );
  assert.match(adminClientSrc, /import "server-only";/);
  assert.equal(adminClientSrc.includes("NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY"), false);
});
