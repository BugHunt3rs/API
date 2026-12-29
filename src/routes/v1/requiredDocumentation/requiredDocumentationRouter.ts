import readRequiredDocumentations from "@/application/handlers/required_documentation/readRequiredDocumentations";
import { USERS } from "@/domain/entities/User";
import { authorize } from "@/routes/middlewares/authenticate";
import express from "express";

export const requiredDocumentationRouter = express.Router();

requiredDocumentationRouter.get(
  "/",
  authorize([USERS.ADMIN, USERS.OPERATOR, USERS.DISPATCHER]),
  readRequiredDocumentations,
);

export default requiredDocumentationRouter;
