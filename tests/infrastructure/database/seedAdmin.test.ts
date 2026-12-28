import { isPasswordCorrect } from "@/infrastructure/authentication/passwordHashing";
import UserRepository from "@/infrastructure/database/repositories/user/UserRepository";
import seedAdmin from "@/infrastructure/database/seedAdmin";

jest.mock("@/infrastructure/database/repositories/user/UserRepository", () => ({
  __esModule: true,
  default: {
    readAll: jest.fn(),
    readRoleId: jest.fn(),
    create: jest.fn(),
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

describe("seedAdmin", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env["ADMIN_USER_PASSWORD"];
    delete process.env["ADMIN_USER_NAME"];
    delete process.env["ADMIN_USER_EMAIL"];
    delete process.env["ADMIN_USER_LOGIN"];
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("creates the first administrator with defaults and a hashed password", async () => {
    process.env["ADMIN_USER_PASSWORD"] = "admin-secret";
    jest.mocked(UserRepository.readAll).mockResolvedValue([]);
    jest.mocked(UserRepository.readRoleId).mockResolvedValue(1);
    jest.mocked(UserRepository.create).mockResolvedValue(storedAdmin);

    const result = await seedAdmin();

    expect(UserRepository.readAll).toHaveBeenCalledWith("ADMIN", 1, 1);
    expect(UserRepository.readRoleId).toHaveBeenCalledWith("ADMIN");

    const createdPayload = jest.mocked(UserRepository.create).mock.calls[0]?.[0];
    expect(createdPayload).toBeDefined();
    expect(createdPayload?.name).toBe("Administrator");
    expect(createdPayload?.email).toBe("admin@quimiport.local");
    expect(createdPayload?.login).toBe("admin");
    expect(createdPayload?.role_id).toBe(1);
    expect(createdPayload?.password_hash).not.toBe("admin-secret");
    expect(isPasswordCorrect("admin-secret", createdPayload!.password_hash)).toBe(true);

    expect(result).not.toHaveProperty("password_hash");
    expect(result?.login).toBe("admin");
  });

  it("uses custom admin name, email and login from environment variables", async () => {
    process.env["ADMIN_USER_PASSWORD"] = "custom-secret";
    process.env["ADMIN_USER_NAME"] = "  Main Admin  ";
    process.env["ADMIN_USER_EMAIL"] = "  root@quimiport.com  ";
    process.env["ADMIN_USER_LOGIN"] = "  root  ";
    jest.mocked(UserRepository.readAll).mockResolvedValue([]);
    jest.mocked(UserRepository.readRoleId).mockResolvedValue(1);
    jest.mocked(UserRepository.create).mockResolvedValue({
      ...storedAdmin,
      name: "Main Admin",
      email: "root@quimiport.com",
      login: "root",
    });

    await seedAdmin();

    expect(UserRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Main Admin",
        email: "root@quimiport.com",
        login: "root",
        role_id: 1,
      }),
    );
  });

  it("skips creation when an administrator already exists", async () => {
    jest.mocked(UserRepository.readAll).mockResolvedValue([storedAdmin]);

    const result = await seedAdmin();

    expect(result).toBeNull();
    expect(UserRepository.create).not.toHaveBeenCalled();
  });

  it("throws an error when ADMIN_USER_PASSWORD is missing and no admin exists", async () => {
    jest.mocked(UserRepository.readAll).mockResolvedValue([]);

    await expect(seedAdmin()).rejects.toThrow(
      "ADMIN_USER_PASSWORD must be set to create the first administrator",
    );
    expect(UserRepository.create).not.toHaveBeenCalled();
  });

  it("throws an error when the ADMIN role does not exist", async () => {
    process.env["ADMIN_USER_PASSWORD"] = "admin-secret";
    jest.mocked(UserRepository.readAll).mockResolvedValue([]);
    jest.mocked(UserRepository.readRoleId).mockResolvedValue(null);

    await expect(seedAdmin()).rejects.toThrow(
      "ADMIN role was not found in the database",
    );
    expect(UserRepository.create).not.toHaveBeenCalled();
  });
});
