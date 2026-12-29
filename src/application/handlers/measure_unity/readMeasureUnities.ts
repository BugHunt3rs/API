import MeasureUnityRepository from "@/infrastructure/database/repositories/measure_unity/MeasureUnityRepository";
import createHandler from "@/utils/createHandler";
import ERROR_MESSAGES from "@/utils/errorsMessages";

const readMeasureUnities = createHandler(async ({ response }) => {
  try {
    const measureUnities = await MeasureUnityRepository.readAll();
    response.json({ data: measureUnities });
  } catch {
    response.status(500).json({ error: ERROR_MESSAGES.UNEXPECTED_ERROR });
  }
});

export default readMeasureUnities;
