import type { UserRole } from "@/domain/entities/User";
import type IUserRepository from "@/domain/repositories/IUserRepository";
import { prisma } from "../../prismaClient";

const UserRepository: IUserRepository = {
  create: async (user) => prisma.user.create({ data: user }),

  readAll: async (role, page, limit, username) => {
    const where = {
      role: { name: role },
      ...(username ? { login: { contains: username, mode: "insensitive" as const } } : {}),
    };
    return prisma.user.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { id: "asc" },
    });
  },

  readById: async (id, role) =>
    prisma.user.findFirst({
      where: {
        id,
        ...(role ? { role: { name: role } } : {}),
      },
    }),

  readByLogin: async (login) => {
    const user = await prisma.user.findFirst({
      where: { login, active: true },
      include: { role: true },
    });

    if (!user) return null;

    return {
      ...user,
      role: { name: user.role.name as UserRole },
    };
  },

  readRoleId: async (role) => {
    const roleData = await prisma.role.findUnique({ where: { name: role } });
    return roleData?.id ?? null;
  },

  update: async (id, user) =>
    prisma.user.update({
      where: { id },
      data: { ...user, update_date: new Date() },
    }),

  delete: async (id) => prisma.user.delete({ where: { id } }),
};

export default UserRepository;
