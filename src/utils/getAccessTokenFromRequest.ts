import type { Request } from "express";

const BEARER_PREFIX = "Bearer ";

export default function getAccessTokenFromRequest(request: Request): string | undefined {
  const authorizationHeader = request.header("authorization");
  if (!authorizationHeader?.startsWith(BEARER_PREFIX)) return undefined;

  return authorizationHeader.slice(BEARER_PREFIX.length);
}
