import express from "express";
import { authorize } from "../../middlewares/authenticate";
import createChemical from "../../../application/handlers/chemicals/createChemical";
import readChemicals from "../../../application/handlers/chemicals/readChemicals";
import updateChemical from "../../../application/handlers/chemicals/updateChemicals";
import readChemicalById from "../../../application/handlers/chemicals/readChemicalById";
import deleteChemical from "../../../application/handlers/chemicals/deleteChemical";
import deactivateChemical from "../../../application/handlers/chemicals/deactivateChemical";

export const chemicalRouter = express.Router();

chemicalRouter.post("/", authorize("ADMIN", "OPERATOR"), createChemical);
chemicalRouter.get("/", authorize("ADMIN", "OPERATOR", "DISPATCHER"), readChemicals);
chemicalRouter.get("/:id", authorize("ADMIN", "OPERATOR", "DISPATCHER"), readChemicalById);
chemicalRouter.patch("/deactivate/:id", authorize("ADMIN", "OPERATOR"), deactivateChemical);
chemicalRouter.patch("/:id", authorize("ADMIN", "OPERATOR"), updateChemical);
chemicalRouter.delete("/:id", authorize("ADMIN", "OPERATOR"), deleteChemical);
