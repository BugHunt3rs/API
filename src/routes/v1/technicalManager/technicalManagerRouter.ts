import readTechnicalManagers from "@/application/handlers/technical_manager/readTechnicalManagers";
import { USERS } from "@/domain/entities/User";
import { authorize } from "@/routes/middlewares/authenticate";
import express from "express";

export const technicalManagerRouter = express.Router();

technicalManagerRouter.get(
  "/",
  authorize([USERS.ADMIN, USERS.OPERATOR, USERS.DISPATCHER]),
  readTechnicalManagers,
);

export default technicalManagerRouter;
