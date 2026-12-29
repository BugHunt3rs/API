import type { MeasureUnity } from "../entities/MeasureUnity";

export default interface IMeasureUnityRepository {
  readAll: () => Promise<MeasureUnity[]>;
}
