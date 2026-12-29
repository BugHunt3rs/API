import { USERS } from "@/domain/entities/User";
import UserRepository from "@/infrastructure/database/repositories/user/UserRepository";
import logger from "@/infrastructure/logger/logger";
import createHandler from "@/utils/createHandler";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import getPagination from "@/utils/getPagination";
import getUserWithoutPassword from "@/utils/getUserWithoutPassword";

const readAdmins = createHandler(async ({ request, response }) => {
  const pagination = getPagination(request);

  try {
    const users = await UserRepository.readAll(USERS.ADMIN, pagination.page, pagination.limit);
    response.status(200).json({ data: users.map(getUserWithoutPassword) });
  } catch (error) {
    logger.error(request, error as string);
    response.status(500).json({ error: ERROR_MESSAGES.UNEXPECTED_ERROR });
  }
});

export default readAdmins;
