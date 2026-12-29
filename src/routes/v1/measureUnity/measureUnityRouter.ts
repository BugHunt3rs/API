import readMeasureUnities from "@/application/handlers/measure_unity/readMeasureUnities";
import { USERS } from "@/domain/entities/User";
import { authorize } from "@/routes/middlewares/authenticate";
import express from "express";

export const measureUnityRouter = express.Router();

measureUnityRouter.get(
  "/",
  authorize([USERS.ADMIN, USERS.OPERATOR, USERS.DISPATCHER]),
  readMeasureUnities,
);

export default measureUnityRouter;
