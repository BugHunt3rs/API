import express from "express";
import { USERS } from "../../../domain/entities/User";
import { authorize } from "../../middlewares/authenticate";
import createChemical from "../../../application/handlers/chemicals/createChemical";
import readChemicals from "../../../application/handlers/chemicals/readChemicals";
import updateChemical from "../../../application/handlers/chemicals/updateChemicals";
import readChemicalById from "../../../application/handlers/chemicals/readChemicalById";
import deleteChemical from "../../../application/handlers/chemicals/deleteChemical";
import deactivateChemical from "../../../application/handlers/chemicals/deactivateChemical";

export const chemicalRouter = express.Router();

chemicalRouter.post("/", authorize([USERS.ADMIN, USERS.OPERATOR]), createChemical);
chemicalRouter.get("/", authorize([USERS.ADMIN, USERS.OPERATOR, USERS.DISPATCHER]), readChemicals);
chemicalRouter.get("/:id", authorize([USERS.ADMIN, USERS.OPERATOR, USERS.DISPATCHER]), readChemicalById);
chemicalRouter.patch("/deactivate/:id", authorize([USERS.ADMIN, USERS.OPERATOR]), deactivateChemical);
chemicalRouter.patch("/:id", authorize([USERS.ADMIN, USERS.OPERATOR]), updateChemical);
chemicalRouter.delete("/:id", authorize([USERS.ADMIN, USERS.OPERATOR]), deleteChemical);
