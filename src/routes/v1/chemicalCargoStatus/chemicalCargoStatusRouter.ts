import createChemicalCargoStatus from "@/application/handlers/chemical_cargo_status/createChemicalCargoStatus";
import deleteChemicalCargoStats from "@/application/handlers/chemical_cargo_status/deleteChemicalCargoStatus";
import readChemicalCargoStatus from "@/application/handlers/chemical_cargo_status/readChemicalCargoStatus";
import readChemicalCargoStatusById from "@/application/handlers/chemical_cargo_status/readChemicalCargoStatusById";
import { authorize } from "@/routes/middlewares/authenticate";
import express from "express";

export const chemicalCargoStatusRouter = express.Router();

chemicalCargoStatusRouter.post("/", authorize("ADMIN", "OPERATOR"), createChemicalCargoStatus);
chemicalCargoStatusRouter.get("/", authorize("ADMIN", "OPERATOR", "DISPATCHER"), readChemicalCargoStatus);
chemicalCargoStatusRouter.get("/:id", authorize("ADMIN", "OPERATOR", "DISPATCHER"), readChemicalCargoStatusById);
chemicalCargoStatusRouter.delete("/:id", authorize("ADMIN", "OPERATOR"), deleteChemicalCargoStats);
