import {
  createPasswordHash,
  isPasswordCorrect,
} from "@/infrastructure/authentication/passwordHashing";

describe("passwordHashing", () => {
  it("creates a salted scrypt hash that never contains the plain password", () => {
    const hash = createPasswordHash("my-secret-password");

    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(hash).not.toContain("my-secret-password");
  });

  it("generates different hashes for the same password because of the random salt", () => {
    const firstHash = createPasswordHash("same-password");
    const secondHash = createPasswordHash("same-password");

    expect(firstHash).not.toBe(secondHash);
  });

  it("validates the correct password against its stored hash", () => {
    const hash = createPasswordHash("correct-password");

    expect(isPasswordCorrect("correct-password", hash)).toBe(true);
  });

  it("rejects an incorrect password", () => {
    const hash = createPasswordHash("correct-password");

    expect(isPasswordCorrect("wrong-password", hash)).toBe(false);
  });

  it("rejects malformed stored hashes", () => {
    expect(isPasswordCorrect("secret", "plain-text")).toBe(false);
    expect(isPasswordCorrect("secret", "bcrypt$salt$hash")).toBe(false);
    expect(isPasswordCorrect("secret", "scrypt$only-salt")).toBe(false);
  });
});
