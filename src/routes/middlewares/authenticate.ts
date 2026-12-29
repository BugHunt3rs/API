import type { UserRole } from "@/domain/entities/User";
import { verifyAccessToken } from "@/infrastructure/authentication/accessToken";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import getAccessTokenFromRequest from "@/utils/getAccessTokenFromRequest";
import createMiddleware from "./createMiddleware";

export const authenticate = createMiddleware(({ request, response, next }) => {
  const token = getAccessTokenFromRequest(request);
  const user = token ? verifyAccessToken(token) : null;

  if (!user) {
    response.status(401).json({ error: ERROR_MESSAGES.UNAUTHORIZED });
    return;
  }

  response.locals.user = user;
  next();
});

export const authorize = (allowedRoles: readonly UserRole[]) =>
  createMiddleware(({ response, next }) => {
    if (
      !response.locals.user ||
      !allowedRoles.includes(response.locals.user.role)
    ) {
      response
        .status(403)
        .json({ error: ERROR_MESSAGES.INSUFFICIENT_PERMISSIONS });
      return;
    }

    next();
  });
