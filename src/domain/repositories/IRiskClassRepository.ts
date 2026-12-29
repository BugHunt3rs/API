import type { RiskClass } from "../entities/RiskClass";

export default interface IRiskClassRepository {
  readAll: () => Promise<RiskClass[]>;
}
