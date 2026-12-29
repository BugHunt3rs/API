import express from "express";
import { USERS } from "../../../domain/entities/User";
import { authenticate, authorize } from "../../middlewares/authenticate";
import createOperator from "../../../application/handlers/users/createOperator";
import readOperators from "../../../application/handlers/users/readOperators";
import updateOperator from "../../../application/handlers/users/updateOperator";
import deleteOperator from "../../../application/handlers/users/deleteOperator";

export const operatorRouter = express.Router();

operatorRouter.post("/", authenticate, authorize([USERS.ADMIN]), createOperator);
operatorRouter.get("/", authenticate, authorize([USERS.ADMIN, USERS.OPERATOR]), readOperators);
operatorRouter.put("/:id", authenticate, authorize([USERS.ADMIN]), updateOperator);
operatorRouter.delete("/:id", authenticate, authorize([USERS.ADMIN]), deleteOperator);

export default operatorRouter;
