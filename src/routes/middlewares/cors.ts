import createMiddleware from "./createMiddleware";

const HTTP_NO_CONTENT = 204;
const ALLOWED_METHODS = "GET, POST, PUT, PATCH, DELETE, OPTIONS";
const ALLOWED_HEADERS = "Content-Type, Authorization";
const DEFAULT_CORS_ORIGIN = "*";

export const cors = createMiddleware(({ request, response, next }) => {
  const allowedOrigin = process.env["CORS_ORIGIN"] || DEFAULT_CORS_ORIGIN;

  response.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  response.setHeader("Access-Control-Allow-Methods", ALLOWED_METHODS);
  response.setHeader("Access-Control-Allow-Headers", ALLOWED_HEADERS);

  if (request.method === "OPTIONS") {
    response.sendStatus(HTTP_NO_CONTENT);
    return;
  }

  next();
});
