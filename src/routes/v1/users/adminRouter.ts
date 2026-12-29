import express from "express";
import { USERS } from "../../../domain/entities/User";
import { authenticate, authorize } from "../../middlewares/authenticate";
import readAdmins from "../../../application/handlers/users/readAdmins";
import updateAdmin from "../../../application/handlers/users/updateAdmin";
import deleteAdmin from "../../../application/handlers/users/deleteAdmin";

export const adminRouter = express.Router();

adminRouter.get("/", authenticate, authorize([USERS.ADMIN]), readAdmins);
adminRouter.put("/:id", authenticate, authorize([USERS.ADMIN]), updateAdmin);
adminRouter.delete("/:id", authenticate, authorize([USERS.ADMIN]), deleteAdmin);

export default adminRouter;
