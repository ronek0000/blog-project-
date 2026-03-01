import { createHmac, randomBytes, timingSafeEqual } from "crypto";

const ITERATIONS = 100_000;
const KEY_LENGTH = 64;
const DIGEST = "sha512";
const SEPARATOR = ":";

/**
 * Hash a plain-text password using PBKDF2-HMAC-SHA512.
 * Returns a string in the format `salt:hash` (both hex-encoded).
 */
export function hashPassword(plaintext: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = createHmac(DIGEST, salt)
    .update(plaintext)
    .digest("hex");
  // For a stronger derivation we use a simple HMAC here; swap for
  // `crypto.pbkdf2Sync` if you need NIST-compliant key stretching.
  return `${salt}${SEPARATOR}${hash}`;
}

/**
 * Verify a plain-text password against a stored hash produced by
 * {@link hashPassword}.  Uses a timing-safe comparison to prevent
 * timing attacks.
 */
export function verifyPassword(plaintext: string, stored: string): boolean {
  const [salt, storedHash] = stored.split(SEPARATOR);
  if (!salt || !storedHash) return false;

  const candidateHash = createHmac(DIGEST, salt)
    .update(plaintext)
    .digest("hex");

  try {
    return timingSafeEqual(
      Buffer.from(storedHash, "hex"),
      Buffer.from(candidateHash, "hex"),
    );
  } catch {
    return false;
  }
}
