import blockChemicalCargo from "@/application/handlers/chemical_cargo/blockChemicalCargo";
import cancelChemicalCargo from "@/application/handlers/chemical_cargo/cancelChemicalCargo";
import { createChemicalCargo } from "@/application/handlers/chemical_cargo/createChemicalCargo";
import deliverChemicalCargoDocumentation from "@/application/handlers/chemical_cargo/deliverChemicalCargoDocumentation";
import readChemicalCargoById from "@/application/handlers/chemical_cargo/readChemicalCargoById";
import readChemicalCargos from "@/application/handlers/chemical_cargo/readChemicalCargos";
import releaseChemicalCargo from "@/application/handlers/chemical_cargo/releaseChemicalCargo";
import updateChemicalCargoStatus from "@/application/handlers/chemical_cargo/updateChemicalCargoStatus";
import { USERS } from "@/domain/entities/User";
import { authorize } from "@/routes/middlewares/authenticate";
import express from "express";

export const chemicalCargoRouter = express.Router();

chemicalCargoRouter.post("/", authorize([USERS.ADMIN, USERS.OPERATOR]), createChemicalCargo);
chemicalCargoRouter.get("/", authorize([USERS.ADMIN, USERS.OPERATOR, USERS.DISPATCHER]), readChemicalCargos);
chemicalCargoRouter.get("/:id", authorize([USERS.ADMIN, USERS.OPERATOR, USERS.DISPATCHER]), readChemicalCargoById);
chemicalCargoRouter.patch("/:id", authorize([USERS.ADMIN, USERS.OPERATOR]), updateChemicalCargoStatus);
chemicalCargoRouter.patch("/block/:id", authorize([USERS.ADMIN, USERS.OPERATOR]), blockChemicalCargo);
chemicalCargoRouter.patch("/release/:id", authorize([USERS.ADMIN, USERS.OPERATOR]), releaseChemicalCargo);
chemicalCargoRouter.patch("/cancel/:id", authorize([USERS.ADMIN, USERS.OPERATOR]), cancelChemicalCargo);
chemicalCargoRouter.patch(
  "/documentation/:id",
  authorize([USERS.ADMIN, USERS.OPERATOR]),
  deliverChemicalCargoDocumentation,
);

export default chemicalCargoRouter;
