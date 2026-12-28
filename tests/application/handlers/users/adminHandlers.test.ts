import deleteAdmin from "@/application/handlers/users/deleteAdmin";
import readAdmins from "@/application/handlers/users/readAdmins";
import updateAdmin from "@/application/handlers/users/updateAdmin";
import UserRepository from "@/infrastructure/database/repositories/user/UserRepository";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import { mockRequest, mockResponse } from "../../../helpers/mockHttp";

jest.mock("@/infrastructure/database/repositories/user/UserRepository", () => ({
  __esModule: true,
  default: {
    readAll: jest.fn(),
    readById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

const storedAdmin = {
  id: 1,
  name: "Administrator",
  email: "admin@quimiport.local",
  login: "admin",
  password_hash: "scrypt$salt$hash",
  role_id: 1,
  active: true,
  create_date: new Date("2026-01-01T00:00:00Z"),
  update_date: new Date("2026-01-01T00:00:00Z"),
};

const publicAdmin = {
  id: 1,
  name: "Administrator",
  email: "admin@quimiport.local",
  login: "admin",
  active: true,
  create_date: storedAdmin.create_date,
  update_date: storedAdmin.update_date,
};

describe("admin handlers", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("readAdmins", () => {
    it("lists administrators with pagination and without password hashes", async () => {
      jest.mocked(UserRepository.readAll).mockResolvedValue([storedAdmin]);
      const response = mockResponse();

      await readAdmins(
        mockRequest({}, {}, { query: { page: "2", limit: "5" } }),
        response,
      );

      expect(UserRepository.readAll).toHaveBeenCalledWith("ADMIN", 2, 5);
      expect(response.status).toHaveBeenCalledWith(200);
      expect(response.json).toHaveBeenCalledWith({ data: [publicAdmin] });
    });
  });

  describe("updateAdmin", () => {
    it("updates an administrator's name and email", async () => {
      const updated = { ...storedAdmin, name: "New Admin", email: "new@quimiport.local" };
      jest.mocked(UserRepository.readById).mockResolvedValue(storedAdmin);
      jest.mocked(UserRepository.update).mockResolvedValue(updated);
      const response = mockResponse();

      await updateAdmin(
        mockRequest({ name: "  New Admin  ", email: "new@quimiport.local" }, { id: "1" }),
        response,
      );

      expect(UserRepository.readById).toHaveBeenCalledWith(1, "ADMIN");
      expect(UserRepository.update).toHaveBeenCalledWith(1, {
        name: "New Admin",
        email: "new@quimiport.local",
      });
      expect(response.status).toHaveBeenCalledWith(200);
      expect(response.json).toHaveBeenCalledWith({
        data: { ...publicAdmin, name: "New Admin", email: "new@quimiport.local" },
      });
    });

    it("returns 400 when the route id is invalid", async () => {
      const response = mockResponse();

      await updateAdmin(
        mockRequest({ name: "Admin", email: "a@b.com" }, { id: "abc" }),
        response,
      );

      expect(UserRepository.update).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(400);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.INVALID_ID,
      });
    });

    it("returns 400 when required fields are missing or empty", async () => {
      const response = mockResponse();

      await updateAdmin(mockRequest({ name: "   ", email: "a@b.com" }, { id: "1" }), response);

      expect(UserRepository.update).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(400);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.BAD_REQUEST,
      });
    });

    it("returns 404 when no admin with the given id exists", async () => {
      jest.mocked(UserRepository.readById).mockResolvedValue(null);
      const response = mockResponse();

      await updateAdmin(
        mockRequest({ name: "New Admin", email: "new@quimiport.local" }, { id: "99" }),
        response,
      );

      expect(UserRepository.update).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(404);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.NOT_FOUND,
      });
    });

    it("returns 409 when updating to an email already in use", async () => {
      jest.mocked(UserRepository.readById).mockResolvedValue(storedAdmin);
      jest.mocked(UserRepository.update).mockRejectedValue({ code: "P2002" });
      const response = mockResponse();

      await updateAdmin(
        mockRequest({ name: "New Admin", email: "taken@quimiport.local" }, { id: "1" }),
        response,
      );

      expect(response.status).toHaveBeenCalledWith(409);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.CONFLICT,
      });
    });
  });

  describe("deleteAdmin", () => {
    it("deletes an existing admin and returns it without password_hash", async () => {
      jest.mocked(UserRepository.readById).mockResolvedValue(storedAdmin);
      jest.mocked(UserRepository.delete).mockResolvedValue(storedAdmin);
      const response = mockResponse();

      await deleteAdmin(mockRequest({}, { id: "1" }), response);

      expect(UserRepository.readById).toHaveBeenCalledWith(1, "ADMIN");
      expect(UserRepository.delete).toHaveBeenCalledWith(1);
      expect(response.status).toHaveBeenCalledWith(200);
      expect(response.json).toHaveBeenCalledWith({ data: publicAdmin });
    });

    it("returns 400 when the route id is invalid", async () => {
      const response = mockResponse();

      await deleteAdmin(mockRequest({}, { id: "invalid" }), response);

      expect(UserRepository.delete).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(400);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.INVALID_ID,
      });
    });

    it("returns 404 when the admin does not exist", async () => {
      jest.mocked(UserRepository.readById).mockResolvedValue(null);
      const response = mockResponse();

      await deleteAdmin(mockRequest({}, { id: "99" }), response);

      expect(UserRepository.delete).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(404);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.NOT_FOUND,
      });
    });
  });
});
