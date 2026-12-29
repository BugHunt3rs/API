import type IRequiredDocumentationRepository from "@/domain/repositories/IRequiredDocumentationRepository";
import { prisma } from "../../prismaClient";

const RequiredDocumentationRepository: IRequiredDocumentationRepository = {
  readAll: async () => {
    const requiredDocumentations = await prisma.required_documentation.findMany(
      { orderBy: { id: "asc" } },
    );

    return requiredDocumentations;
  },

  readById: async (id) => {
    const requiredDocumentation = await prisma.required_documentation.findFirst(
      { where: { id } },
    );

    return requiredDocumentation;
  },
};

export default RequiredDocumentationRepository;
