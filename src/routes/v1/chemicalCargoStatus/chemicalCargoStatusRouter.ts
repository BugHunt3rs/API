import createChemicalCargoStatus from "@/application/handlers/chemical_cargo_status/createChemicalCargoStatus";
import deleteChemicalCargoStats from "@/application/handlers/chemical_cargo_status/deleteChemicalCargoStatus";
import readChemicalCargoStatus from "@/application/handlers/chemical_cargo_status/readChemicalCargoStatus";
import readChemicalCargoStatusById from "@/application/handlers/chemical_cargo_status/readChemicalCargoStatusById";
import readChemicalCargoStatusTransitions from "@/application/handlers/chemical_cargo_status/readChemicalCargoStatusTransitions";
import { USERS } from "@/domain/entities/User";
import { authorize } from "@/routes/middlewares/authenticate";
import express from "express";

export const chemicalCargoStatusRouter = express.Router();

chemicalCargoStatusRouter.post("/", authorize([USERS.ADMIN, USERS.OPERATOR]), createChemicalCargoStatus);
chemicalCargoStatusRouter.get("/", authorize([USERS.ADMIN, USERS.OPERATOR, USERS.DISPATCHER]), readChemicalCargoStatus);
chemicalCargoStatusRouter.get("/transitions", authorize([USERS.ADMIN, USERS.OPERATOR, USERS.DISPATCHER]), readChemicalCargoStatusTransitions);
chemicalCargoStatusRouter.get("/:id", authorize([USERS.ADMIN, USERS.OPERATOR, USERS.DISPATCHER]), readChemicalCargoStatusById);
chemicalCargoStatusRouter.delete("/:id", authorize([USERS.ADMIN, USERS.OPERATOR]), deleteChemicalCargoStats);
