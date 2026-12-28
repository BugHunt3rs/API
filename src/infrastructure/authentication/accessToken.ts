import { createHmac, timingSafeEqual } from "node:crypto";
import type { UserRole } from "@/domain/entities/User";

type AccessTokenData = {
  id: number;
  role: UserRole;
  expiresAt: number;
};

const ACCESS_TOKEN_DURATION_IN_SECONDS = 60 * 60 * 8;
const MILLISECONDS_IN_SECOND = 1000;

function getAuthenticationSecret(): string {
  return process.env["JWT_SECRET"] || "change-this-secret-in-production";
}

function encode(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function getCurrentTimeInSeconds(): number {
  return Math.floor(Date.now() / MILLISECONDS_IN_SECOND);
}

function isUserRole(role: unknown): role is UserRole {
  return role === "ADMIN" || role === "OPERATOR" || role === "DISPATCHER";
}

export function createAccessToken(id: number, role: UserRole): string {
  const header = encode({ algorithm: "HS256", type: "JWT" });
  const data = encode({
    id,
    role,
    expiresAt: getCurrentTimeInSeconds() + ACCESS_TOKEN_DURATION_IN_SECONDS,
  });
  const content = `${header}.${data}`;
  const signature = createHmac("sha256", getAuthenticationSecret()).update(content).digest("base64url");
  return `${content}.${signature}`;
}

export function verifyAccessToken(token: string): { id: number; role: UserRole } | null {
  const [header, data, signature] = token.split(".");
  if (!header || !data || !signature) return null;

  const expectedSignature = createHmac("sha256", getAuthenticationSecret()).update(`${header}.${data}`).digest();
  const receivedSignature = Buffer.from(signature, "base64url");
  if (expectedSignature.length !== receivedSignature.length || !timingSafeEqual(expectedSignature, receivedSignature)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(data, "base64url").toString()) as AccessTokenData;
    if (decoded.expiresAt <= getCurrentTimeInSeconds() || !Number.isInteger(decoded.id) || !isUserRole(decoded.role)) {
      return null;
    }
    return { id: decoded.id, role: decoded.role };
  } catch {
    return null;
  }
}
