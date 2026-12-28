import express from "express";
import authenticateUser from "../../../application/handlers/users/authenticateUser";
import adminRouter from "./adminRouter";
import operatorRouter from "./operatorRouter";
import dispatcherRouter from "./dispatcherRouter";

const userRouter = express.Router();

userRouter.post("/auth", authenticateUser);
userRouter.use("/admins", adminRouter);
userRouter.use("/operators", operatorRouter);
userRouter.use("/dispatchers", dispatcherRouter);

export default userRouter;
