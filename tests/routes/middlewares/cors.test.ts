import type { Request, Response } from "express";
import { cors } from "@/routes/middlewares/cors";
import { mockNext } from "../../helpers/mockHttp";

const HTTP_NO_CONTENT = 204;

function createCorsRequest(method: string): Request {
  return { method } as unknown as Request;
}

function createCorsResponse() {
  const response = {
    setHeader: jest.fn(),
    sendStatus: jest.fn(),
  };

  return response as typeof response & Response;
}

describe("cors middleware", () => {
  const originalCorsOrigin = process.env["CORS_ORIGIN"];

  afterEach(() => {
    if (originalCorsOrigin === undefined) {
      delete process.env["CORS_ORIGIN"];
    } else {
      process.env["CORS_ORIGIN"] = originalCorsOrigin;
    }
  });

  it("sets default CORS headers and calls next for regular requests", () => {
    delete process.env["CORS_ORIGIN"];
    const request = createCorsRequest("GET");
    const response = createCorsResponse();
    const next = mockNext();

    cors(request, response, next);

    expect(response.setHeader).toHaveBeenCalledWith("Access-Control-Allow-Origin", "*");
    expect(response.setHeader).toHaveBeenCalledWith(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    );
    expect(response.setHeader).toHaveBeenCalledWith(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization",
    );
    expect(response.sendStatus).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });

  it("responds with 204 and does not call next for OPTIONS preflight requests", () => {
    delete process.env["CORS_ORIGIN"];
    const request = createCorsRequest("OPTIONS");
    const response = createCorsResponse();
    const next = mockNext();

    cors(request, response, next);

    expect(response.setHeader).toHaveBeenCalledWith("Access-Control-Allow-Origin", "*");
    expect(response.sendStatus).toHaveBeenCalledWith(HTTP_NO_CONTENT);
    expect(next).not.toHaveBeenCalled();
  });

  it("uses CORS_ORIGIN environment variable when configured", () => {
    process.env["CORS_ORIGIN"] = "http://localhost:3001";
    const request = createCorsRequest("POST");
    const response = createCorsResponse();
    const next = mockNext();

    cors(request, response, next);

    expect(response.setHeader).toHaveBeenCalledWith(
      "Access-Control-Allow-Origin",
      "http://localhost:3001",
    );
    expect(next).toHaveBeenCalledTimes(1);
  });
});
