import type { Request } from "express";

const DEFAULT_PAGINATION_SIZE = 20;
const DEFAULT_PAGE = 1;
const MAXIMUM_PAGINATION_SIZE = 100;

export default function getPagination(
  request: Request,
): { page: number; limit: number } {
  const receivedPage = Number(request.query["page"] ?? DEFAULT_PAGE);
  const receivedLimit = Number(request.query["limit"] ?? DEFAULT_PAGINATION_SIZE);

  const page = Number.isInteger(receivedPage) && receivedPage > 0
    ? receivedPage
    : DEFAULT_PAGE;
  const limit = Number.isInteger(receivedLimit) && receivedLimit > 0 && receivedLimit <= MAXIMUM_PAGINATION_SIZE
    ? receivedLimit
    : DEFAULT_PAGINATION_SIZE;

  return { page, limit };
}
