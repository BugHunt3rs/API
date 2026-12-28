import type { Request } from "express";

export default function getUserId(request: Request): number | null {
  const id = request.params["id"];
  const numericUserId = Number(id);
  if (
    !id ||
    Array.isArray(id) ||
    Number.isNaN(numericUserId) ||
    !Number.isInteger(numericUserId) ||
    numericUserId <= 0
  ) {
    return null;
  }
  return numericUserId;
}
