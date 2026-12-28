import type { UserAuthenticationRequest } from "@/domain/entities/User";
import UserRepository from "@/infrastructure/database/repositories/user/UserRepository";
import logger from "@/infrastructure/logger/logger";
import { createAccessToken } from "@/infrastructure/authentication/accessToken";
import { isPasswordCorrect } from "@/infrastructure/authentication/passwordHashing";
import createHandler from "@/utils/createHandler";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import hasProperties from "@/utils/hasProperty";

const authenticateUser = createHandler(async ({ request, response }) => {
  const body: UserAuthenticationRequest = request.body;

  if (!hasProperties(body, ["username", "password"]).notEmptyStrings()) {
    logger.error(request, ERROR_MESSAGES.BAD_REQUEST);
    response.status(400).json({ error: ERROR_MESSAGES.BAD_REQUEST });
    return;
  }

  const { username, password } = body;

  try {
    const user = await UserRepository.readByLogin(username.trim());
    if (!user || !isPasswordCorrect(password, user.password_hash)) {
      logger.error(request, ERROR_MESSAGES.INVALID_CREDENTIALS);
      response.status(401).json({ error: ERROR_MESSAGES.INVALID_CREDENTIALS });
      return;
    }

    const accessToken = createAccessToken(user.id, user.role.name);

    response.status(200).json({ data: { access_token: accessToken } });
  } catch (error) {
    logger.error(request, error as string);
    response.status(500).json({ error: ERROR_MESSAGES.UNEXPECTED_ERROR });
  }
});

export default authenticateUser;
