import TechnicalManagerRepository from "@/infrastructure/database/repositories/technical_manager/TechnicalManagerRepository";
import createHandler from "@/utils/createHandler";
import ERROR_MESSAGES from "@/utils/errorsMessages";

const readTechnicalManagers = createHandler(async ({ response }) => {
  try {
    const technicalManagers = await TechnicalManagerRepository.readAll();
    response.json({ data: technicalManagers });
  } catch {
    response.status(500).json({ error: ERROR_MESSAGES.UNEXPECTED_ERROR });
  }
});

export default readTechnicalManagers;
