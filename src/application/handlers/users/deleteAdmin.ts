import { USERS } from "@/domain/entities/User";
import UserRepository from "@/infrastructure/database/repositories/user/UserRepository";
import logger from "@/infrastructure/logger/logger";
import createHandler from "@/utils/createHandler";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import getUserWithoutPassword from "@/utils/getUserWithoutPassword";
import getUserId from "@/utils/getUserId";

const deleteAdmin = createHandler(async ({ request, response }) => {
  const id = getUserId(request);
  if (id === null) {
    logger.error(request, ERROR_MESSAGES.INVALID_ID);
    response.status(400).json({ error: ERROR_MESSAGES.INVALID_ID });
    return;
  }

  try {
    const admin = await UserRepository.readById(id, USERS.ADMIN);
    if (!admin) {
      logger.error(request, ERROR_MESSAGES.NOT_FOUND);
      response.status(404).json({ error: ERROR_MESSAGES.NOT_FOUND });
      return;
    }

    const deletedAdmin = await UserRepository.delete(id);

    logger.deletion(request, getUserWithoutPassword(deletedAdmin));
    response.status(200).json({ data: getUserWithoutPassword(deletedAdmin) });
  } catch (error) {
    logger.error(request, error as string);
    response.status(500).json({ error: ERROR_MESSAGES.UNEXPECTED_ERROR });
  }
});

export default deleteAdmin;
