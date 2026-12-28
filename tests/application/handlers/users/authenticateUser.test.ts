import authenticateUser from "@/application/handlers/users/authenticateUser";
import { verifyAccessToken } from "@/infrastructure/authentication/accessToken";
import { createPasswordHash } from "@/infrastructure/authentication/passwordHashing";
import UserRepository from "@/infrastructure/database/repositories/user/UserRepository";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import { mockRequest, mockResponse } from "../../../helpers/mockHttp";

jest.mock("@/infrastructure/database/repositories/user/UserRepository", () => ({
  __esModule: true,
  default: { readByLogin: jest.fn() },
}));

const storedUser = {
  id: 1,
  name: "Operator One",
  email: "operator@quimiport.local",
  login: "operator01",
  password_hash: createPasswordHash("secret123"),
  role_id: 2,
  active: true,
  create_date: new Date("2026-01-01T00:00:00Z"),
  update_date: new Date("2026-01-01T00:00:00Z"),
  role: { name: "OPERATOR" as const },
};

describe("authenticateUser", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env["JWT_SECRET"] = "auth-handler-test-secret";
  });

  it("returns an access token when username and password are valid", async () => {
    jest.mocked(UserRepository.readByLogin).mockResolvedValue(storedUser);
    const response = mockResponse();

    await authenticateUser(
      mockRequest({ username: "operator01", password: "secret123" }),
      response,
    );

    expect(UserRepository.readByLogin).toHaveBeenCalledWith("operator01");
    expect(response.status).toHaveBeenCalledWith(200);

    const jsonPayload = response.json.mock.calls[0]?.[0] as {
      data: { access_token: string };
    };
    expect(verifyAccessToken(jsonPayload.data.access_token)).toEqual({
      id: 1,
      role: "OPERATOR",
    });
  });

  it("returns 401 when the user does not exist", async () => {
    jest.mocked(UserRepository.readByLogin).mockResolvedValue(null);
    const response = mockResponse();

    await authenticateUser(
      mockRequest({ username: "unknown", password: "secret123" }),
      response,
    );

    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith({
      error: ERROR_MESSAGES.INVALID_CREDENTIALS,
    });
  });

  it("returns 401 when the password is incorrect", async () => {
    jest.mocked(UserRepository.readByLogin).mockResolvedValue(storedUser);
    const response = mockResponse();

    await authenticateUser(
      mockRequest({ username: "operator01", password: "wrong-password" }),
      response,
    );

    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith({
      error: ERROR_MESSAGES.INVALID_CREDENTIALS,
    });
  });

  it.each([
    {},
    { username: "operator01" },
    { password: "secret123" },
    { username: "   ", password: "secret123" },
    { username: 123, password: "secret123" },
  ])("returns 400 when credentials payload is invalid (%o)", async (body) => {
    const response = mockResponse();

    await authenticateUser(mockRequest(body), response);

    expect(UserRepository.readByLogin).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      error: ERROR_MESSAGES.BAD_REQUEST,
    });
  });
});
