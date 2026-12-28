import express from "express";
import { authenticate, authorize } from "../../middlewares/authenticate";
import readAdmins from "../../../application/handlers/users/readAdmins";
import updateAdmin from "../../../application/handlers/users/updateAdmin";
import deleteAdmin from "../../../application/handlers/users/deleteAdmin";

export const adminRouter = express.Router();

adminRouter.get("/", authenticate, authorize("ADMIN"), readAdmins);
adminRouter.put("/:id", authenticate, authorize("ADMIN"), updateAdmin);
adminRouter.delete("/:id", authenticate, authorize("ADMIN"), deleteAdmin);

export default adminRouter;
