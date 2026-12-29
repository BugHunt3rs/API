import type IMeasureUnityRepository from "@/domain/repositories/IMeasureUnityRepository";
import { prisma } from "../../prismaClient";

const MeasureUnityRepository: IMeasureUnityRepository = {
  readAll: async () => {
    const measureUnities = await prisma.measure_unity.findMany({
      orderBy: { id: "asc" },
    });

    return measureUnities;
  },
};

export default MeasureUnityRepository;
