import RiskClassRepository from "@/infrastructure/database/repositories/risk_class/RiskClassRepository";
import createHandler from "@/utils/createHandler";
import ERROR_MESSAGES from "@/utils/errorsMessages";

const readRiskClasses = createHandler(async ({ response }) => {
  try {
    const riskClasses = await RiskClassRepository.readAll();
    response.json({ data: riskClasses });
  } catch {
    response.status(500).json({ error: ERROR_MESSAGES.UNEXPECTED_ERROR });
  }
});

export default readRiskClasses;
