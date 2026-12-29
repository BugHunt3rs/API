import type IRiskClassRepository from "@/domain/repositories/IRiskClassRepository";
import { prisma } from "../../prismaClient";

const RiskClassRepository: IRiskClassRepository = {
  readAll: async () => {
    const riskClasses = await prisma.risk_class.findMany({
      orderBy: { id: "asc" },
    });

    return riskClasses;
  },
};

export default RiskClassRepository;
