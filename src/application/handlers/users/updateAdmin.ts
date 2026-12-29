import { USERS, type UpdateAdminRequest } from "@/domain/entities/User";
import UserRepository from "@/infrastructure/database/repositories/user/UserRepository";
import logger from "@/infrastructure/logger/logger";
import createHandler from "@/utils/createHandler";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import getUserId from "@/utils/getUserId";
import getUserWithoutPassword from "@/utils/getUserWithoutPassword";
import hasProperties from "@/utils/hasProperty";
import isUniqueConstraintError from "@/utils/isUniqueConstraintError";

const updateAdmin = createHandler(async ({ request, response }) => {
  const id = getUserId(request);
  if (id === null) {
    logger.error(request, ERROR_MESSAGES.INVALID_ID);
    response.status(400).json({ error: ERROR_MESSAGES.INVALID_ID });
    return;
  }

  const body: UpdateAdminRequest = request.body;

  if (!hasProperties(body, ["name", "email"]).notEmptyStrings()) {
    logger.error(request, ERROR_MESSAGES.BAD_REQUEST);
    response.status(400).json({ error: ERROR_MESSAGES.BAD_REQUEST });
    return;
  }

  const { name, email } = body;

  try {
    const admin = await UserRepository.readById(id, USERS.ADMIN);
    if (!admin) {
      logger.error(request, ERROR_MESSAGES.NOT_FOUND);
      response.status(404).json({ error: ERROR_MESSAGES.NOT_FOUND });
      return;
    }

    const adminUpdateData = {
      name: name.trim(),
      email: email.trim(),
    };

    const updatedAdmin = await UserRepository.update(id, adminUpdateData);
    const adminWithoutPassword = getUserWithoutPassword(updatedAdmin);

    logger.update(request, getUserWithoutPassword(admin), adminWithoutPassword);
    response.status(200).json({ data: adminWithoutPassword });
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

export default updateAdmin;
