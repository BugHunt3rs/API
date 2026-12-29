import type ICompatibilityGroupRepository from "@/domain/repositories/ICompatibilityGroupRepository";
import { prisma } from "../../prismaClient";

const CompatibilityGroupRepository: ICompatibilityGroupRepository = {
  readAll: async () => {
    const compatibilityGroups = await prisma.compatibility_group.findMany({
      orderBy: { id: "asc" },
    });

    return compatibilityGroups;
  },
};

export default CompatibilityGroupRepository;
