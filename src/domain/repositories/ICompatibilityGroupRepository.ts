import type { CompatibilityGroup } from "../entities/CompatibilityGroup";

export default interface ICompatibilityGroupRepository {
  readAll: () => Promise<CompatibilityGroup[]>;
}
