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
    const token = createAccessToken(7, "OPERATOR");
    const payload = verifyAccessToken(token);

    expect(payload).toEqual({ id: 7, role: "OPERATOR" });
  });

  it("rejects a token with a tampered payload", () => {
    const token = createAccessToken(7, "DISPATCHER");
    const [header, , signature] = token.split(".");
    const tamperedPayload = Buffer.from(
      JSON.stringify({ id: 7, role: "ADMIN", expiresAt: Math.floor(Date.now() / 1000) + 3600 }),
    ).toString("base64url");

    expect(verifyAccessToken(`${header}.${tamperedPayload}.${signature}`)).toBeNull();
  });

  it("rejects a token signed with a different secret", () => {
    const token = createAccessToken(1, "ADMIN");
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
    const token = createAccessToken(1, "ADMIN");

    nowSpy.mockReturnValue(nineHoursLater);
    expect(verifyAccessToken(token)).toBeNull();

    nowSpy.mockRestore();
  });
});
