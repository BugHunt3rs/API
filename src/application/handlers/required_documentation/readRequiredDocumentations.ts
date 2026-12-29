import RequiredDocumentationRepository from "@/infrastructure/database/repositories/required_documentation/RequiredDocumentationRepository";
import createHandler from "@/utils/createHandler";
import ERROR_MESSAGES from "@/utils/errorsMessages";

const readRequiredDocumentations = createHandler(async ({ response }) => {
  try {
    const requiredDocumentations =
      await RequiredDocumentationRepository.readAll();
    response.json({ data: requiredDocumentations });
  } catch {
    response.status(500).json({ error: ERROR_MESSAGES.UNEXPECTED_ERROR });
  }
});

export default readRequiredDocumentations;
