import type {
  ChemicalCargoStatus,
  NewChemicalCargoStatus,
} from "../entities/ChemicalCargoStatus";
import type IRepository from "./IRepository";

export default interface IChemicalCargoStatusRepository extends IRepository<
  ChemicalCargoStatus,
  NewChemicalCargoStatus
> {}
