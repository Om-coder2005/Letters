import { createHash, randomBytes } from "node:crypto";

const TOKEN_FORMAT_REGEX = /^[A-Za-z0-9_-]{32,128}$/;

/**
 * Generates a cryptographically random 256-bit URL-safe token.
 * Never store or log the returned raw token on the server.
 */
export function generateRecipientToken(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * Computes the SHA-256 hex digest of a raw recipient token.
 * Only this hash is persisted in PostgreSQL.
 */
export function hashRecipientToken(rawToken: string): string {
  return createHash("sha256").update(rawToken, "utf8").digest("hex");
}

/**
 * Validates token format before performing database lookups.
 */
export function isValidTokenFormat(rawToken: string): boolean {
  return TOKEN_FORMAT_REGEX.test(rawToken);
}
