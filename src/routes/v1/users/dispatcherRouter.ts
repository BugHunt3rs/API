import express from "express";
import { authenticate, authorize } from "../../middlewares/authenticate";
import createDispatcher from "../../../application/handlers/users/createDispatcher";
import readDispatchers from "../../../application/handlers/users/readDispatchers";
import updateDispatcher from "../../../application/handlers/users/updateDispatcher";
import deleteDispatcher from "../../../application/handlers/users/deleteDispatcher";

export const dispatcherRouter = express.Router();

dispatcherRouter.post("/", authenticate, authorize("ADMIN", "OPERATOR"), createDispatcher);
dispatcherRouter.get("/", authenticate, authorize("ADMIN", "OPERATOR", "DISPATCHER"), readDispatchers);
dispatcherRouter.put("/:id", authenticate, authorize("ADMIN", "OPERATOR"), updateDispatcher);
dispatcherRouter.delete("/:id", authenticate, authorize("ADMIN", "OPERATOR"), deleteDispatcher);

export default dispatcherRouter;
