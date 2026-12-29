import CompatibilityGroupRepository from "@/infrastructure/database/repositories/compatibility_group/CompatibilityGroupRepository";
import createHandler from "@/utils/createHandler";
import ERROR_MESSAGES from "@/utils/errorsMessages";

const readCompatibilityGroups = createHandler(async ({ response }) => {
  try {
    const compatibilityGroups = await CompatibilityGroupRepository.readAll();
    response.json({ data: compatibilityGroups });
  } catch {
    response.status(500).json({ error: ERROR_MESSAGES.UNEXPECTED_ERROR });
  }
});

export default readCompatibilityGroups;
