import { getCargoStatusTransitions } from "@/domain/rules/chemical_cargo/cargoStatusRules";
import createHandler from "@/utils/createHandler";

const readChemicalCargoStatusTransitions = createHandler(async ({ response }) => {
  response.json({ data: getCargoStatusTransitions() });
});

export default readChemicalCargoStatusTransitions;
