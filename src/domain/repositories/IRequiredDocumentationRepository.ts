import type { RequiredDocumentation } from "../entities/RequiredDocumentation";

export default interface IRequiredDocumentationRepository {
  readAll: () => Promise<RequiredDocumentation[]>;
  readById: (id: number) => Promise<RequiredDocumentation | null>;
}
