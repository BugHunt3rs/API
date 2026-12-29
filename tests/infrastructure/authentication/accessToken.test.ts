import { USERS } from "@/domain/entities/User";
import {
  createAccessToken,
  verifyAccessToken,
} from "@/infrastructure/authentication/accessToken";

describe("accessToken", () => {
  const originalSecret = process.env["JWT_SECRET"];

  beforeEach(() => {
    process.env["JWT_SECRET"] = "test-jwt-secret";
  });

  afterAll(() => {
    if (originalSecret === undefined) {
      delete process.env["JWT_SECRET"];
    } else {
      process.env["JWT_SECRET"] = originalSecret;
    }
  });

  it("creates and verifies a valid access token", () => {
    const token = createAccessToken(7, USERS.OPERATOR);
    const payload = verifyAccessToken(token);

    expect(payload).toEqual({ id: 7, role: USERS.OPERATOR });
  });

  it("uses standard RFC 7519 JWT header and payload claims", () => {
    const token = createAccessToken(7, USERS.OPERATOR);
    const [encodedHeader, encodedPayload] = token.split(".");
    const header = JSON.parse(
      Buffer.from(encodedHeader!, "base64url").toString(),
    ) as Record<string, unknown>;
    const payload = JSON.parse(
      Buffer.from(encodedPayload!, "base64url").toString(),
    ) as Record<string, unknown>;

    expect(header).toEqual({ alg: "HS256", typ: "JWT" });
    expect(payload["id"]).toBe(7);
    expect(payload["role"]).toBe(USERS.OPERATOR);
    expect(typeof payload["iat"]).toBe("number");
    expect(typeof payload["exp"]).toBe("number");
    expect((payload["exp"] as number) - (payload["iat"] as number)).toBe(
      60 * 60 * 8,
    );
  });

  it("rejects a token with a tampered payload", () => {
    const token = createAccessToken(7, USERS.DISPATCHER);
    const [header, , signature] = token.split(".");
    const tamperedPayload = Buffer.from(
      JSON.stringify({
        id: 7,
        role: USERS.ADMIN,
        exp: Math.floor(Date.now() / 1000) + 3600,
      }),
    ).toString("base64url");

    expect(
      verifyAccessToken(`${header}.${tamperedPayload}.${signature}`),
    ).toBeNull();
  });

  it("rejects an unsigned token with alg none", () => {
    const header = Buffer.from(
      JSON.stringify({ alg: "none", typ: "JWT" }),
    ).toString("base64url");
    const payload = Buffer.from(
      JSON.stringify({
        id: 1,
        role: USERS.ADMIN,
        exp: Math.floor(Date.now() / 1000) + 3600,
      }),
    ).toString("base64url");

    expect(verifyAccessToken(`${header}.${payload}.`)).toBeNull();
  });

  it("rejects a token signed with a different secret", () => {
    const token = createAccessToken(1, USERS.ADMIN);
    process.env["JWT_SECRET"] = "another-secret";

    expect(verifyAccessToken(token)).toBeNull();
  });

  it("rejects a malformed token", () => {
    expect(verifyAccessToken("not-a-valid-token")).toBeNull();
    expect(verifyAccessToken("only.two")).toBeNull();
  });

  it("rejects an expired token", () => {
    const nowSpy = jest.spyOn(Date, "now");
    const creationTime = 1_700_000_000_000;
    const nineHoursLater = creationTime + 9 * 60 * 60 * 1000;

    nowSpy.mockReturnValue(creationTime);
    const token = createAccessToken(1, USERS.ADMIN);

    nowSpy.mockReturnValue(nineHoursLater);
    expect(verifyAccessToken(token)).toBeNull();

    nowSpy.mockRestore();
  });

  it("throws when JWT_SECRET is missing or blank", () => {
    const token = createAccessToken(1, USERS.ADMIN);

    delete process.env["JWT_SECRET"];
    expect(() => createAccessToken(1, USERS.ADMIN)).toThrow(
      "JWT_SECRET environment variable is not set",
    );
    expect(() => verifyAccessToken(token)).toThrow(
      "JWT_SECRET environment variable is not set",
    );

    process.env["JWT_SECRET"] = "   ";
    expect(() => createAccessToken(1, USERS.ADMIN)).toThrow(
      "JWT_SECRET environment variable is not set",
    );
    expect(() => verifyAccessToken(token)).toThrow(
      "JWT_SECRET environment variable is not set",
    );
  });
});
