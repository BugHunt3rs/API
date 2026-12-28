import blockChemicalCargo from "@/application/handlers/chemical_cargo/blockChemicalCargo";
import cancelChemicalCargo from "@/application/handlers/chemical_cargo/cancelChemicalCargo";
import { createChemicalCargo } from "@/application/handlers/chemical_cargo/createChemicalCargo";
import deliverChemicalCargoDocumentation from "@/application/handlers/chemical_cargo/deliverChemicalCargoDocumentation";
import readChemicalCargoById from "@/application/handlers/chemical_cargo/readChemicalCargoById";
import readChemicalCargos from "@/application/handlers/chemical_cargo/readChemicalCargos";
import releaseChemicalCargo from "@/application/handlers/chemical_cargo/releaseChemicalCargo";
import updateChemicalCargoStatus from "@/application/handlers/chemical_cargo/updateChemicalCargoStatus";
import { authorize } from "@/routes/middlewares/authenticate";
import express from "express";

export const chemicalCargoRouter = express.Router();

chemicalCargoRouter.post("/", authorize("ADMIN", "OPERATOR"), createChemicalCargo);
chemicalCargoRouter.get("/", authorize("ADMIN", "OPERATOR", "DISPATCHER"), readChemicalCargos);
chemicalCargoRouter.get("/:id", authorize("ADMIN", "OPERATOR", "DISPATCHER"), readChemicalCargoById);
chemicalCargoRouter.patch("/:id", authorize("ADMIN", "OPERATOR"), updateChemicalCargoStatus);
chemicalCargoRouter.patch("/block/:id", authorize("ADMIN", "OPERATOR"), blockChemicalCargo);
chemicalCargoRouter.patch("/release/:id", authorize("ADMIN", "OPERATOR"), releaseChemicalCargo);
chemicalCargoRouter.patch("/cancel/:id", authorize("ADMIN", "OPERATOR"), cancelChemicalCargo);
chemicalCargoRouter.patch(
  "/documentation/:id",
  authorize("ADMIN", "OPERATOR"),
  deliverChemicalCargoDocumentation,
);

export default chemicalCargoRouter;
