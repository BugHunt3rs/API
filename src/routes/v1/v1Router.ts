import express from "express";
import { chemicalRouter } from "./chemicals/chemicalRouter";
import chemicalCargoRouter from "./chemicalCargo/chemicalCargoRouter";
import { chemicalCargoStatusRouter } from "./chemicalCargoStatus/chemicalCargoStatusRouter";
import compatibilityGroupRouter from "./compatibilityGroup/compatibilityGroupRouter";
import measureUnityRouter from "./measureUnity/measureUnityRouter";
import requiredDocumentationRouter from "./requiredDocumentation/requiredDocumentationRouter";
import riskClassRouter from "./riskClass/riskClassRouter";
import technicalManagerRouter from "./technicalManager/technicalManagerRouter";
import routeLogger from "../middlewares/logging/routeLogger";
import userRouter from "./users/userRouter";
import { authenticate } from "../middlewares/authenticate";

export const v1Router = express.Router();

v1Router.use(routeLogger);

v1Router.get("/", (_, response) => {
    response.json({ message: "V1 Router Working" });
});

v1Router.use("/chemical", authenticate, chemicalRouter);
v1Router.use("/chemicalCargo", authenticate, chemicalCargoRouter);
v1Router.use("/chemicalCargoStatus", authenticate, chemicalCargoStatusRouter);
v1Router.use("/riskClass", authenticate, riskClassRouter);
v1Router.use("/compatibilityGroup", authenticate, compatibilityGroupRouter);
v1Router.use("/measureUnity", authenticate, measureUnityRouter);
v1Router.use("/requiredDocumentation", authenticate, requiredDocumentationRouter);
v1Router.use("/technicalManager", authenticate, technicalManagerRouter);
v1Router.use("/", userRouter);

export default v1Router;
