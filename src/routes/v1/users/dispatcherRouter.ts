import express from "express";
import { USERS } from "../../../domain/entities/User";
import { authenticate, authorize } from "../../middlewares/authenticate";
import createDispatcher from "../../../application/handlers/users/createDispatcher";
import readDispatchers from "../../../application/handlers/users/readDispatchers";
import updateDispatcher from "../../../application/handlers/users/updateDispatcher";
import deleteDispatcher from "../../../application/handlers/users/deleteDispatcher";

export const dispatcherRouter = express.Router();

dispatcherRouter.post("/", authenticate, authorize([USERS.ADMIN, USERS.OPERATOR]), createDispatcher);
dispatcherRouter.get("/", authenticate, authorize([USERS.ADMIN, USERS.OPERATOR, USERS.DISPATCHER]), readDispatchers);
dispatcherRouter.put("/:id", authenticate, authorize([USERS.ADMIN, USERS.OPERATOR]), updateDispatcher);
dispatcherRouter.delete("/:id", authenticate, authorize([USERS.ADMIN, USERS.OPERATOR]), deleteDispatcher);

export default dispatcherRouter;
