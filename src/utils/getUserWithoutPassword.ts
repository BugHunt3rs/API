import type { User } from "@/domain/entities/User";

export default function getUserWithoutPassword(user: User): Omit<User, "password_hash" | "role_id"> {
  const { password_hash, role_id, ...userWithoutPassword } = user;
  return userWithoutPassword;
}
