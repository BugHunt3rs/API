import { USERS } from "@/domain/entities/User";
import UserRepository from "@/infrastructure/database/repositories/user/UserRepository";
import logger from "@/infrastructure/logger/logger";
import createHandler from "@/utils/createHandler";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import getPagination from "@/utils/getPagination";
import getUserWithoutPassword from "@/utils/getUserWithoutPassword";

const readDispatchers = createHandler(async ({ request, response }) => {
  const pagination = getPagination(request);
  const { username } = request.query;

  if (username !== undefined && typeof username !== "string") {
    logger.error(request, ERROR_MESSAGES.BAD_REQUEST);
    response.status(400).json({ error: ERROR_MESSAGES.BAD_REQUEST });
    return;
  }

  const trimmedUsername = typeof username === "string" ? username.trim() : "";
  const usernameFilter = trimmedUsername.length > 0 ? trimmedUsername : undefined;

  try {
    const users = await UserRepository.readAll(
      USERS.DISPATCHER,
      pagination.page,
      pagination.limit,
      usernameFilter,
    );

    response.status(200).json({ data: users.map(getUserWithoutPassword) });
  } catch (error) {
    logger.error(request, error as string);
    response.status(500).json({ error: ERROR_MESSAGES.UNEXPECTED_ERROR });
  }
});

export default readDispatchers;
