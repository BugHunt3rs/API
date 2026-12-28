import createDispatcher from "@/application/handlers/users/createDispatcher";
import deleteDispatcher from "@/application/handlers/users/deleteDispatcher";
import readDispatchers from "@/application/handlers/users/readDispatchers";
import updateDispatcher from "@/application/handlers/users/updateDispatcher";
import { isPasswordCorrect } from "@/infrastructure/authentication/passwordHashing";
import UserRepository from "@/infrastructure/database/repositories/user/UserRepository";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import { mockRequest, mockResponse } from "../../../helpers/mockHttp";

jest.mock("@/infrastructure/database/repositories/user/UserRepository", () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    readAll: jest.fn(),
    readById: jest.fn(),
    readRoleId: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

const storedDispatcher = {
  id: 3,
  name: "Marina Despachante",
  email: "marina@quimiport.local",
  login: "marina",
  password_hash: "scrypt$salt$hash",
  role_id: 3,
  active: true,
  create_date: new Date("2026-01-01T00:00:00Z"),
  update_date: new Date("2026-01-01T00:00:00Z"),
};

const publicDispatcher = {
  id: 3,
  name: "Marina Despachante",
  email: "marina@quimiport.local",
  login: "marina",
  active: true,
  create_date: storedDispatcher.create_date,
  update_date: storedDispatcher.update_date,
};

describe("dispatcher handlers", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createDispatcher", () => {
    it("creates a dispatcher with a hashed password and hides password_hash in the response", async () => {
      jest.mocked(UserRepository.readRoleId).mockResolvedValue(3);
      jest.mocked(UserRepository.create).mockResolvedValue(storedDispatcher);
      const response = mockResponse();

      await createDispatcher(
        mockRequest({
          name: "Marina Despachante",
          email: "marina@quimiport.local",
          username: "marina",
          password: "dispatcher-pass",
        }),
        response,
      );

      expect(UserRepository.readRoleId).toHaveBeenCalledWith("DISPATCHER");
      const createdPayload = jest.mocked(UserRepository.create).mock.calls[0]?.[0];
      expect(createdPayload).toBeDefined();
      expect(createdPayload?.password_hash).not.toBe("dispatcher-pass");
      expect(isPasswordCorrect("dispatcher-pass", createdPayload!.password_hash)).toBe(true);

      expect(response.status).toHaveBeenCalledWith(201);
      expect(response.json).toHaveBeenCalledWith({ data: publicDispatcher });
    });

    it("returns 400 when required fields are missing", async () => {
      const response = mockResponse();

      await createDispatcher(mockRequest({ name: "Marina" }), response);

      expect(UserRepository.create).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(400);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.BAD_REQUEST,
      });
    });

    it("returns 409 when email or username already exists", async () => {
      jest.mocked(UserRepository.readRoleId).mockResolvedValue(3);
      jest.mocked(UserRepository.create).mockRejectedValue({ code: "P2002" });
      const response = mockResponse();

      await createDispatcher(
        mockRequest({
          name: "Marina",
          email: "marina@quimiport.local",
          username: "marina",
          password: "secret",
        }),
        response,
      );

      expect(response.status).toHaveBeenCalledWith(409);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.CONFLICT,
      });
    });
  });

  describe("readDispatchers", () => {
    it("lists dispatchers with pagination and username filter", async () => {
      jest.mocked(UserRepository.readAll).mockResolvedValue([storedDispatcher]);
      const response = mockResponse();

      await readDispatchers(
        mockRequest({}, {}, { query: { page: "1", limit: "15", username: "mar" } }),
        response,
      );

      expect(UserRepository.readAll).toHaveBeenCalledWith("DISPATCHER", 1, 15, "mar");
      expect(response.status).toHaveBeenCalledWith(200);
      expect(response.json).toHaveBeenCalledWith({ data: [publicDispatcher] });
    });

    it("returns 400 when username query param is not a string", async () => {
      const response = mockResponse();

      await readDispatchers(
        mockRequest({}, {}, { query: { username: ["x", "y"] } }),
        response,
      );

      expect(UserRepository.readAll).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(400);
    });
  });

  describe("updateDispatcher", () => {
    it("updates a dispatcher without requiring a new password", async () => {
      const updated = { ...storedDispatcher, name: "Marina Silva" };
      jest.mocked(UserRepository.readById).mockResolvedValue(storedDispatcher);
      jest.mocked(UserRepository.update).mockResolvedValue(updated);
      const response = mockResponse();

      await updateDispatcher(
        mockRequest(
          { name: "Marina Silva", email: "marina@quimiport.local" },
          { id: "3" },
        ),
        response,
      );

      expect(UserRepository.readById).toHaveBeenCalledWith(3, "DISPATCHER");
      expect(UserRepository.update).toHaveBeenCalledWith(3, {
        name: "Marina Silva",
        email: "marina@quimiport.local",
      });
      expect(response.status).toHaveBeenCalledWith(200);
    });

    it("hashes and updates the password when a new password is provided", async () => {
      jest.mocked(UserRepository.readById).mockResolvedValue(storedDispatcher);
      jest.mocked(UserRepository.update).mockResolvedValue(storedDispatcher);
      const response = mockResponse();

      await updateDispatcher(
        mockRequest(
          {
            name: "Marina Despachante",
            email: "marina@quimiport.local",
            password: "new-dispatcher-pass",
          },
          { id: "3" },
        ),
        response,
      );

      const updatePayload = jest.mocked(UserRepository.update).mock.calls[0]?.[1];
      expect(updatePayload?.password_hash).toBeDefined();
      expect(isPasswordCorrect("new-dispatcher-pass", updatePayload!.password_hash!)).toBe(true);
      expect(response.status).toHaveBeenCalledWith(200);
    });

    it("returns 400 when an optional password is provided as a blank string", async () => {
      const response = mockResponse();

      await updateDispatcher(
        mockRequest(
          { name: "Marina", email: "marina@quimiport.local", password: " " },
          { id: "3" },
        ),
        response,
      );

      expect(UserRepository.update).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(400);
    });

    it("returns 404 when the dispatcher does not exist", async () => {
      jest.mocked(UserRepository.readById).mockResolvedValue(null);
      const response = mockResponse();

      await updateDispatcher(
        mockRequest({ name: "Marina", email: "marina@quimiport.local" }, { id: "99" }),
        response,
      );

      expect(response.status).toHaveBeenCalledWith(404);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.NOT_FOUND,
      });
    });
  });

  describe("deleteDispatcher", () => {
    it("deletes an existing dispatcher", async () => {
      jest.mocked(UserRepository.readById).mockResolvedValue(storedDispatcher);
      jest.mocked(UserRepository.delete).mockResolvedValue(storedDispatcher);
      const response = mockResponse();

      await deleteDispatcher(mockRequest({}, { id: "3" }), response);

      expect(UserRepository.readById).toHaveBeenCalledWith(3, "DISPATCHER");
      expect(UserRepository.delete).toHaveBeenCalledWith(3);
      expect(response.status).toHaveBeenCalledWith(200);
      expect(response.json).toHaveBeenCalledWith({ data: publicDispatcher });
    });

    it("returns 404 when the dispatcher is not found", async () => {
      jest.mocked(UserRepository.readById).mockResolvedValue(null);
      const response = mockResponse();

      await deleteDispatcher(mockRequest({}, { id: "99" }), response);

      expect(UserRepository.delete).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(404);
    });
  });
});
