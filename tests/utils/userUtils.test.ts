import getAccessTokenFromRequest from "@/utils/getAccessTokenFromRequest";
import getPagination from "@/utils/getPagination";
import getUserId from "@/utils/getUserId";
import getUserWithoutPassword from "@/utils/getUserWithoutPassword";
import hasProperties from "@/utils/hasProperty";
import { mockRequest } from "../helpers/mockHttp";

describe("user and request utilities", () => {
  describe("hasProperties", () => {
    it("returns true when all expected properties exist and are not empty", () => {
      const result = hasProperties({ name: "Ana", active: false }, ["name", "active"]);

      expect(result.get).toBe(true);
      expect(result.notEmpty()).toBe(true);
    });

    it("returns false for notEmpty when a string property is blank", () => {
      const result = hasProperties({ name: "   " }, ["name"]);

      expect(result.get).toBe(true);
      expect(result.notEmpty()).toBe(false);
    });

    it("returns false when a property is missing or object is undefined", () => {
      expect(hasProperties({ name: "Ana" } as Record<string, unknown>, ["name", "email"]).get).toBe(false);
      expect(hasProperties(undefined as unknown as Record<string, unknown>, ["name"]).notEmpty()).toBe(false);
      expect(hasProperties(undefined as unknown as Record<string, unknown>, ["name"]).notEmptyStrings()).toBe(false);
    });

    it("validates that every expected property is a non-empty string with notEmptyStrings", () => {
      expect(hasProperties({ username: "admin", password: "secret" }, ["username", "password"]).notEmptyStrings()).toBe(true);
      expect(hasProperties({ username: "   ", password: "secret" }, ["username", "password"]).notEmptyStrings()).toBe(false);
      expect(hasProperties({ username: 123, password: "secret" }, ["username", "password"]).notEmptyStrings()).toBe(false);
    });
  });

  describe("getPagination", () => {
    it("uses default values when page and limit are omitted", () => {
      expect(getPagination(mockRequest())).toEqual({ page: 1, limit: 20 });
    });

    it("parses valid positive integer page and limit values", () => {
      const request = mockRequest({}, {}, { query: { page: "2", limit: "10" } });

      expect(getPagination(request)).toEqual({ page: 2, limit: 10 });
    });

    it("falls back to defaults for invalid or out-of-range values", () => {
      const request = mockRequest({}, {}, { query: { page: "0", limit: "500" } });

      expect(getPagination(request)).toEqual({ page: 1, limit: 20 });
    });
  });

  describe("getUserId", () => {
    it("returns a positive integer id", () => {
      expect(getUserId(mockRequest({}, { id: "5" }))).toBe(5);
    });

    it.each(["abc", "0", "-3", "1.5", ""])("returns null for invalid id %s", (id) => {
      expect(getUserId(mockRequest({}, { id }))).toBeNull();
    });
  });

  describe("getAccessTokenFromRequest", () => {
    it("extracts the bearer token from the authorization header", () => {
      const request = mockRequest({}, {}, { headers: { authorization: "Bearer my-token" } });

      expect(getAccessTokenFromRequest(request)).toBe("my-token");
    });

    it("returns undefined when the header is missing or does not use Bearer", () => {
      expect(getAccessTokenFromRequest(mockRequest())).toBeUndefined();
      expect(
        getAccessTokenFromRequest(mockRequest({}, {}, { headers: { authorization: "Basic abc" } })),
      ).toBeUndefined();
    });
  });

  describe("getUserWithoutPassword", () => {
    it("removes password_hash and role_id from the returned user object", () => {
      const now = new Date();
      const user = {
        id: 1,
        name: "Ana",
        email: "ana@quimiport.local",
        login: "ana",
        password_hash: "scrypt$salt$hash",
        role_id: 2,
        active: true,
        create_date: now,
        update_date: now,
      };

      const sanitized = getUserWithoutPassword(user);

      expect(sanitized).not.toHaveProperty("password_hash");
      expect(sanitized).not.toHaveProperty("role_id");
      expect(sanitized).toEqual({
        id: 1,
        name: "Ana",
        email: "ana@quimiport.local",
        login: "ana",
        active: true,
        create_date: now,
        update_date: now,
      });
    });
  });
});
