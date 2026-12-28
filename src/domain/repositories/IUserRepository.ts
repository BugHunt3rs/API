import type { NewUser, UpdateUser, User, UserRole, UserWithRole } from "../entities/User";

export default interface IUserRepository {
  create: (user: NewUser) => Promise<User>;
  readAll: (
    role: UserRole,
    page: number,
    limit: number,
    username?: string,
  ) => Promise<User[]>;
  readById: (id: number, role?: UserRole) => Promise<User | null>;
  readByLogin: (login: string) => Promise<UserWithRole | null>;
  readRoleId: (role: UserRole) => Promise<number | null>;
  update: (id: number, user: UpdateUser) => Promise<User>;
  delete: (id: number) => Promise<User>;
}
