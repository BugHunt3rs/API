import readCompatibilityGroups from "@/application/handlers/compatibility_group/readCompatibilityGroups";
import { USERS } from "@/domain/entities/User";
import { authorize } from "@/routes/middlewares/authenticate";
import express from "express";

export const compatibilityGroupRouter = express.Router();

compatibilityGroupRouter.get(
  "/",
  authorize([USERS.ADMIN, USERS.OPERATOR, USERS.DISPATCHER]),
  readCompatibilityGroups,
);

export default compatibilityGroupRouter;
