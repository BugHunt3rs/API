import { USERS } from "@/domain/entities/User";
import { createAccessToken } from "@/infrastructure/authentication/accessToken";
import { authenticate, authorize } from "@/routes/middlewares/authenticate";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import { mockNext, mockRequest, mockResponse } from "../../helpers/mockHttp";

describe("authenticate and authorize middlewares", () => {
  beforeEach(() => {
    process.env["JWT_SECRET"] = "middleware-test-secret";
  });

  describe("authenticate", () => {
    it("sets response.locals.user and calls next when the bearer token is valid", () => {
      const token = createAccessToken(3, "OPERATOR");
      const request = mockRequest({}, {}, { headers: { authorization: `Bearer ${token}` } });
      const response = mockResponse();
      const next = mockNext();

      authenticate(request, response, next);

      expect(response.locals.user).toEqual({ id: 3, role: "OPERATOR" });
      expect(next).toHaveBeenCalledTimes(1);
    });

    it("returns 401 when the authorization header is missing", () => {
      const request = mockRequest();
      const response = mockResponse();
      const next = mockNext();

      authenticate(request, response, next);

      expect(next).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(401);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    });

    it("returns 401 when the token is invalid", () => {
      const request = mockRequest({}, {}, { headers: { authorization: "Bearer invalid.token.value" } });
      const response = mockResponse();
      const next = mockNext();

      authenticate(request, response, next);

      expect(next).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(401);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    });
  });

  describe("authorize", () => {
    it("calls next when the authenticated user has an allowed role", () => {
      const middleware = authorize([USERS.ADMIN, USERS.OPERATOR]);
      const response = mockResponse({ user: { id: 2, role: USERS.OPERATOR } });
      const next = mockNext();

      middleware(mockRequest(), response, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it("returns 403 when the user role is not allowed", () => {
      const middleware = authorize([USERS.ADMIN, USERS.OPERATOR]);
      const response = mockResponse({ user: { id: 4, role: USERS.DISPATCHER } });
      const next = mockNext();

      middleware(mockRequest(), response, next);

      expect(next).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(403);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.INSUFFICIENT_PERMISSIONS,
      });
    });

    it("returns 403 when response.locals.user is missing", () => {
      const middleware = authorize([USERS.ADMIN]);
      const response = mockResponse();
      const next = mockNext();

      middleware(mockRequest(), response, next);

      expect(next).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(403);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.INSUFFICIENT_PERMISSIONS,
      });
    });

    it("returns 403 when allowedRoles is empty", () => {
      const middleware = authorize([]);
      const response = mockResponse({ user: { id: 1, role: USERS.ADMIN } });
      const next = mockNext();

      middleware(mockRequest(), response, next);

      expect(next).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(403);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.INSUFFICIENT_PERMISSIONS,
      });
    });
  });
});
