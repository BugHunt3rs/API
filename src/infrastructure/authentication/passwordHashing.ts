import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const PASSWORD_HASH_SIZE = 64;

export function createPasswordHash(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, PASSWORD_HASH_SIZE).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function isPasswordCorrect(password: string, storedHash: string): boolean {
  const [algorithm, salt, hash] = storedHash.split("$");
  if (algorithm !== "scrypt" || !salt || !hash) return false;

  const expectedHash = Buffer.from(hash, "hex");
  const actualHash = scryptSync(password, salt, PASSWORD_HASH_SIZE);
  return expectedHash.length === actualHash.length && timingSafeEqual(expectedHash, actualHash);
}
