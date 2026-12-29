import { USERS } from "@/domain/entities/User";
import UserRepository from "@/infrastructure/database/repositories/user/UserRepository";
import logger from "@/infrastructure/logger/logger";
import createHandler from "@/utils/createHandler";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import getUserWithoutPassword from "@/utils/getUserWithoutPassword";
import getUserId from "@/utils/getUserId";

const deleteOperator = createHandler(async ({ request, response }) => {
  const id = getUserId(request);
  if (id === null) {
    logger.error(request, ERROR_MESSAGES.INVALID_ID);
    response.status(400).json({ error: ERROR_MESSAGES.INVALID_ID });
    return;
  }

  try {
    const operator = await UserRepository.readById(id, USERS.OPERATOR);
    if (!operator) {
      logger.error(request, ERROR_MESSAGES.NOT_FOUND);
      response.status(404).json({ error: ERROR_MESSAGES.NOT_FOUND });
      return;
    }

    const deletedOperator = await UserRepository.delete(id);

    logger.deletion(request, getUserWithoutPassword(deletedOperator));
    response.status(200).json({ data: getUserWithoutPassword(deletedOperator) });
  } catch (error) {
    logger.error(request, error as string);
    response.status(500).json({ error: ERROR_MESSAGES.UNEXPECTED_ERROR });
  }
});

export default deleteOperator;
