import readRiskClasses from "@/application/handlers/risk_class/readRiskClasses";
import { USERS } from "@/domain/entities/User";
import { authorize } from "@/routes/middlewares/authenticate";
import express from "express";

export const riskClassRouter = express.Router();

riskClassRouter.get("/", authorize([USERS.ADMIN, USERS.OPERATOR, USERS.DISPATCHER]), readRiskClasses);

export default riskClassRouter;
