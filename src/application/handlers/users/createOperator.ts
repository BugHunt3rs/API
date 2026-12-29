import { USERS, type NewUserRequest } from "@/domain/entities/User";
import UserRepository from "@/infrastructure/database/repositories/user/UserRepository";
import logger from "@/infrastructure/logger/logger";
import { createPasswordHash } from "@/infrastructure/authentication/passwordHashing";
import createHandler from "@/utils/createHandler";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import getUserWithoutPassword from "@/utils/getUserWithoutPassword";
import hasProperties from "@/utils/hasProperty";
import isUniqueConstraintError from "@/utils/isUniqueConstraintError";

const createOperator = createHandler(async ({ request, response }) => {
  const body: NewUserRequest = request.body;

  if (
    !hasProperties(body, [
      "name",
      "email",
      "username",
      "password",
    ]).notEmptyStrings()
  ) {
    logger.error(request, ERROR_MESSAGES.BAD_REQUEST);
    response.status(400).json({ error: ERROR_MESSAGES.BAD_REQUEST });
    return;
  }

  const { name, email, username, password } = body;

  try {
    const roleId = await UserRepository.readRoleId(USERS.OPERATOR);
    if (!roleId) {
      logger.error(request, ERROR_MESSAGES.UNEXPECTED_ERROR);
      response.status(500).json({ error: ERROR_MESSAGES.UNEXPECTED_ERROR });
      return;
    }

    const operatorData = {
      name: name.trim(),
      email: email.trim(),
      login: username.trim(),
      password_hash: createPasswordHash(password),
      role_id: roleId,
    };

    const operator = await UserRepository.create(operatorData);
    const operatorWithoutPassword = getUserWithoutPassword(operator);

    logger.create(request, operatorWithoutPassword);
    response.status(201).json({ data: operatorWithoutPassword });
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

export default createOperator;
