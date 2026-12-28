import type { NextFunction, Request, Response } from "express";

type MockRequestOptions = {
  query?: Record<string, unknown>;
  headers?: Record<string, string | undefined>;
};

export function mockRequest(
  body: unknown = {},
  params: object = {},
  options: MockRequestOptions = {},
) {
  const normalizedHeaders: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(options.headers ?? {})) {
    normalizedHeaders[key.toLowerCase()] = value;
  }

  return {
    body,
    params,
    query: options.query ?? {},
    header: (name: string) => normalizedHeaders[name.toLowerCase()],
  } as unknown as Request;
}

export function mockResponse(locals: Record<string, unknown> = {}) {
  const response = {
    status: jest.fn(),
    json: jest.fn(),
    locals,
  };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);

  return response as typeof response & Response;
}

export const mockNext = () =>
  jest.fn() as unknown as NextFunction & ReturnType<typeof jest.fn>;
