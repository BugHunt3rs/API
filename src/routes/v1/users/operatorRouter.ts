import express from "express";
import { authenticate, authorize } from "../../middlewares/authenticate";
import createOperator from "../../../application/handlers/users/createOperator";
import readOperators from "../../../application/handlers/users/readOperators";
import updateOperator from "../../../application/handlers/users/updateOperator";
import deleteOperator from "../../../application/handlers/users/deleteOperator";

export const operatorRouter = express.Router();

operatorRouter.post("/", authenticate, authorize("ADMIN"), createOperator);
operatorRouter.get("/", authenticate, authorize("ADMIN", "OPERATOR"), readOperators);
operatorRouter.put("/:id", authenticate, authorize("ADMIN"), updateOperator);
operatorRouter.delete("/:id", authenticate, authorize("ADMIN"), deleteOperator);

export default operatorRouter;
