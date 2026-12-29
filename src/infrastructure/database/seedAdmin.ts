import { USERS } from "@/domain/entities/User";
import { createPasswordHash } from "@/infrastructure/authentication/passwordHashing";
import UserRepository from "@/infrastructure/database/repositories/user/UserRepository";
import getUserWithoutPassword from "@/utils/getUserWithoutPassword";
import isNonEmptyString from "@/utils/isNonEmptyString";

const DEFAULT_ADMIN_NAME = "Administrator";
const DEFAULT_ADMIN_EMAIL = "admin@quimiport.local";
const DEFAULT_ADMIN_LOGIN = "admin";

export default async function seedAdmin() {
  const existingAdmins = await UserRepository.readAll(USERS.ADMIN, 1, 1);
  if (existingAdmins.length > 0) {
    return null;
  }

  const password = process.env["ADMIN_USER_PASSWORD"];
  if (!isNonEmptyString(password)) {
    throw new Error(
      "ADMIN_USER_PASSWORD must be set to create the first administrator",
    );
  }

  const adminRoleId = await UserRepository.readRoleId(USERS.ADMIN);
  if (!adminRoleId) {
    throw new Error("ADMIN role was not found in the database");
  }

  const name = process.env["ADMIN_USER_NAME"]?.trim() || DEFAULT_ADMIN_NAME;
  const email = process.env["ADMIN_USER_EMAIL"]?.trim() || DEFAULT_ADMIN_EMAIL;
  const login = process.env["ADMIN_USER_LOGIN"]?.trim() || DEFAULT_ADMIN_LOGIN;

  const createdAdmin = await UserRepository.create({
    name,
    email,
    login,
    password_hash: createPasswordHash(password),
    role_id: adminRoleId,
  });

  return getUserWithoutPassword(createdAdmin);
}
