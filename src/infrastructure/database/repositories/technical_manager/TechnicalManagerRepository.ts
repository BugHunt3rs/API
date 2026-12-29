import type ITechnicalManagerRepository from "@/domain/repositories/ITechnicalManagerRepository";
import { prisma } from "../../prismaClient";

const TechnicalManagerRepository: ITechnicalManagerRepository = {
  readAll: async () => {
    const technicalManagers = await prisma.technical_manager.findMany({
      orderBy: { id: "asc" },
    });

    return technicalManagers;
  },
};

export default TechnicalManagerRepository;
