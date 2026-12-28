import createOperator from "@/application/handlers/users/createOperator";
import deleteOperator from "@/application/handlers/users/deleteOperator";
import readOperators from "@/application/handlers/users/readOperators";
import updateOperator from "@/application/handlers/users/updateOperator";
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

const storedOperator = {
  id: 2,
  name: "Carlos Operador",
  email: "carlos@quimiport.local",
  login: "carlos",
  password_hash: "scrypt$salt$hash",
  role_id: 2,
  active: true,
  create_date: new Date("2026-01-01T00:00:00Z"),
  update_date: new Date("2026-01-01T00:00:00Z"),
};

const publicOperator = {
  id: 2,
  name: "Carlos Operador",
  email: "carlos@quimiport.local",
  login: "carlos",
  active: true,
  create_date: storedOperator.create_date,
  update_date: storedOperator.update_date,
};

describe("operator handlers", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createOperator", () => {
    it("creates an operator with a hashed password and hides password_hash in the response", async () => {
      jest.mocked(UserRepository.readRoleId).mockResolvedValue(2);
      jest.mocked(UserRepository.create).mockResolvedValue(storedOperator);
      const response = mockResponse();

      await createOperator(
        mockRequest({
          name: "Carlos Operador",
          email: "carlos@quimiport.local",
          username: "carlos",
          password: "plain-password",
        }),
        response,
      );

      expect(UserRepository.readRoleId).toHaveBeenCalledWith("OPERATOR");
      const createdPayload = jest.mocked(UserRepository.create).mock.calls[0]?.[0];
      expect(createdPayload).toBeDefined();
      expect(createdPayload?.login).toBe("carlos");
      expect(createdPayload?.password_hash).not.toBe("plain-password");
      expect(isPasswordCorrect("plain-password", createdPayload!.password_hash)).toBe(true);

      expect(response.status).toHaveBeenCalledWith(201);
      expect(response.json).toHaveBeenCalledWith({ data: publicOperator });
    });

    it("returns 400 when required fields are missing", async () => {
      const response = mockResponse();

      await createOperator(
        mockRequest({ name: "Carlos", email: "carlos@quimiport.local" }),
        response,
      );

      expect(UserRepository.create).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(400);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.BAD_REQUEST,
      });
    });

    it("returns 409 when email or username already exists", async () => {
      jest.mocked(UserRepository.readRoleId).mockResolvedValue(2);
      jest.mocked(UserRepository.create).mockRejectedValue({ code: "P2002" });
      const response = mockResponse();

      await createOperator(
        mockRequest({
          name: "Carlos",
          email: "carlos@quimiport.local",
          username: "carlos",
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

  describe("readOperators", () => {
    it("lists operators with pagination and username filter", async () => {
      jest.mocked(UserRepository.readAll).mockResolvedValue([storedOperator]);
      const response = mockResponse();

      await readOperators(
        mockRequest({}, {}, { query: { page: "1", limit: "10", username: "car" } }),
        response,
      );

      expect(UserRepository.readAll).toHaveBeenCalledWith("OPERATOR", 1, 10, "car");
      expect(response.status).toHaveBeenCalledWith(200);
      expect(response.json).toHaveBeenCalledWith({ data: [publicOperator] });
    });

    it("returns 400 when username query param is not a string", async () => {
      const response = mockResponse();

      await readOperators(
        mockRequest({}, {}, { query: { username: ["a", "b"] } }),
        response,
      );

      expect(UserRepository.readAll).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(400);
    });
  });

  describe("updateOperator", () => {
    it("updates an operator without requiring a new password", async () => {
      const updated = { ...storedOperator, name: "Carlos Atualizado" };
      jest.mocked(UserRepository.readById).mockResolvedValue(storedOperator);
      jest.mocked(UserRepository.update).mockResolvedValue(updated);
      const response = mockResponse();

      await updateOperator(
        mockRequest(
          { name: "Carlos Atualizado", email: "carlos@quimiport.local" },
          { id: "2" },
        ),
        response,
      );

      expect(UserRepository.readById).toHaveBeenCalledWith(2, "OPERATOR");
      expect(UserRepository.update).toHaveBeenCalledWith(2, {
        name: "Carlos Atualizado",
        email: "carlos@quimiport.local",
      });
      expect(response.status).toHaveBeenCalledWith(200);
    });

    it("hashes and updates the password when a new password is provided", async () => {
      jest.mocked(UserRepository.readById).mockResolvedValue(storedOperator);
      jest.mocked(UserRepository.update).mockResolvedValue(storedOperator);
      const response = mockResponse();

      await updateOperator(
        mockRequest(
          {
            name: "Carlos Operador",
            email: "carlos@quimiport.local",
            password: "new-password",
          },
          { id: "2" },
        ),
        response,
      );

      const updatePayload = jest.mocked(UserRepository.update).mock.calls[0]?.[1];
      expect(updatePayload?.password_hash).toBeDefined();
      expect(isPasswordCorrect("new-password", updatePayload!.password_hash!)).toBe(true);
      expect(response.status).toHaveBeenCalledWith(200);
    });

    it("returns 400 when an optional password is provided as a blank string", async () => {
      const response = mockResponse();

      await updateOperator(
        mockRequest(
          { name: "Carlos", email: "carlos@quimiport.local", password: "   " },
          { id: "2" },
        ),
        response,
      );

      expect(UserRepository.update).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(400);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.BAD_REQUEST,
      });
    });

    it("returns 404 when the operator does not exist", async () => {
      jest.mocked(UserRepository.readById).mockResolvedValue(null);
      const response = mockResponse();

      await updateOperator(
        mockRequest({ name: "Carlos", email: "carlos@quimiport.local" }, { id: "99" }),
        response,
      );

      expect(response.status).toHaveBeenCalledWith(404);
      expect(response.json).toHaveBeenCalledWith({
        error: ERROR_MESSAGES.NOT_FOUND,
      });
    });
  });

  describe("deleteOperator", () => {
    it("deletes an existing operator", async () => {
      jest.mocked(UserRepository.readById).mockResolvedValue(storedOperator);
      jest.mocked(UserRepository.delete).mockResolvedValue(storedOperator);
      const response = mockResponse();

      await deleteOperator(mockRequest({}, { id: "2" }), response);

      expect(UserRepository.readById).toHaveBeenCalledWith(2, "OPERATOR");
      expect(UserRepository.delete).toHaveBeenCalledWith(2);
      expect(response.status).toHaveBeenCalledWith(200);
      expect(response.json).toHaveBeenCalledWith({ data: publicOperator });
    });

    it("returns 404 when the operator is not found", async () => {
      jest.mocked(UserRepository.readById).mockResolvedValue(null);
      const response = mockResponse();

      await deleteOperator(mockRequest({}, { id: "99" }), response);

      expect(UserRepository.delete).not.toHaveBeenCalled();
      expect(response.status).toHaveBeenCalledWith(404);
    });
  });
});
