import {
  USERS,
  type UpdateUser,
  type UpdateUserRequest,
} from "@/domain/entities/User";
import UserRepository from "@/infrastructure/database/repositories/user/UserRepository";
import logger from "@/infrastructure/logger/logger";
import { createPasswordHash } from "@/infrastructure/authentication/passwordHashing";
import createHandler from "@/utils/createHandler";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import getUserId from "@/utils/getUserId";
import getUserWithoutPassword from "@/utils/getUserWithoutPassword";
import hasProperties from "@/utils/hasProperty";
import isNonEmptyString from "@/utils/isNonEmptyString";
import isUniqueConstraintError from "@/utils/isUniqueConstraintError";

const updateDispatcher = createHandler(async ({ request, response }) => {
  const id = getUserId(request);
  if (id === null) {
    logger.error(request, ERROR_MESSAGES.INVALID_ID);
    response.status(400).json({ error: ERROR_MESSAGES.INVALID_ID });
    return;
  }

  const body: UpdateUserRequest = request.body;

  if (
    !hasProperties(body, ["name", "email"]).notEmptyStrings() ||
    (body.password !== undefined && !isNonEmptyString(body.password))
  ) {
    logger.error(request, ERROR_MESSAGES.BAD_REQUEST);
    response.status(400).json({ error: ERROR_MESSAGES.BAD_REQUEST });
    return;
  }

  const { name, email, password } = body;

  try {
    const dispatcher = await UserRepository.readById(id, USERS.DISPATCHER);
    if (!dispatcher) {
      logger.error(request, ERROR_MESSAGES.NOT_FOUND);
      response.status(404).json({ error: ERROR_MESSAGES.NOT_FOUND });
      return;
    }

    const dispatcherUpdateData: UpdateUser = {
      name: name.trim(),
      email: email.trim(),
      ...(password !== undefined
        ? { password_hash: createPasswordHash(password) }
        : {}),
    };

    const updatedDispatcher = await UserRepository.update(id, dispatcherUpdateData);
    const dispatcherWithoutPassword = getUserWithoutPassword(updatedDispatcher);

    logger.update(request, getUserWithoutPassword(dispatcher), dispatcherWithoutPassword);
    response.status(200).json({ data: dispatcherWithoutPassword });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      logger.error(request, ERROR_MESSAGES.CONFLICT);
      response.status(409).json({ error: ERROR_MESSAGES.CONFLICT });
      return;
    }

    logger.error(request, error as string);
    response.status(500).json({ error: ERROR_MESSAGES.UNEXPECTED_ERROR });
  }
});

export default updateDispatcher;
