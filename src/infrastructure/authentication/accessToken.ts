import jwt from "jsonwebtoken";
import { USERS, type UserRole } from "@/domain/entities/User";

const ACCESS_TOKEN_DURATION_IN_SECONDS = 60 * 60 * 8;
const VALID_USER_ROLES: readonly string[] = Object.values(USERS);

function getAuthenticationSecret(): string {
  const secret = process.env["JWT_SECRET"];

  if (!secret || !secret.trim()) {
    throw new Error("JWT_SECRET environment variable is not set");
  }

  return secret;
}

function isUserRole(role: unknown): role is UserRole {
  return typeof role === "string" && VALID_USER_ROLES.includes(role);
}

export function createAccessToken(id: number, role: UserRole): string {
  return jwt.sign({ id, role }, getAuthenticationSecret(), {
    algorithm: "HS256",
    expiresIn: ACCESS_TOKEN_DURATION_IN_SECONDS,
  });
}

export function verifyAccessToken(
  token: string,
): { id: number; role: UserRole } | null {
  const secret = getAuthenticationSecret();

  try {
    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });

    if (typeof decoded === "string") return null;

    const { id, role } = decoded;

    if (typeof id !== "number" || !Number.isInteger(id) || !isUserRole(role)) {
      return null;
    }

    return { id, role };
  } catch {
    return null;
  }
}
