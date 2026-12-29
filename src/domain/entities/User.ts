export const USERS = {
  ADMIN: "ADMIN",
  OPERATOR: "OPERATOR",
  DISPATCHER: "DISPATCHER",
} as const;

export type UserRole = (typeof USERS)[keyof typeof USERS];

export type User = {
  id: number;
  name: string;
  email: string;
  login: string;
  password_hash: string;
  role_id: number;
  active: boolean;
  create_date: Date;
  update_date: Date;
};

export type UserWithRole = User & {
  role: {
    name: UserRole;
  };
};

export type NewUser = Omit<User, "id" | "create_date" | "update_date" | "active">;

export type UpdateUser = Partial<Pick<User, "name" | "email" | "password_hash">>;

export type NewUserRequest = {
  name: string;
  email: string;
  username: string;
  password: string;
};

export type UpdateAdminRequest = {
  name: string;
  email: string;
};

export type UpdateUserRequest = UpdateAdminRequest & {
  password?: string;
};

export type UserAuthenticationRequest = Pick<NewUserRequest, "username" | "password">;
