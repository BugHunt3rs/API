import type { TechnicalManager } from "../entities/TechnicalManager";

export default interface ITechnicalManagerRepository {
  readAll: () => Promise<TechnicalManager[]>;
}
