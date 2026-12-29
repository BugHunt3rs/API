import readChemicalCargoStatusTransitions from "@/application/handlers/chemical_cargo_status/readChemicalCargoStatusTransitions";
import { getCargoStatusTransitions } from "@/domain/rules/chemical_cargo/cargoStatusRules";
import { mockNext, mockRequest, mockResponse } from "../../../helpers/mockHttp";

describe("readChemicalCargoStatusTransitions", () => {
  it("returns the cargo status transition map derived from domain rules", () => {
    const transitions = getCargoStatusTransitions();

    expect(transitions["Blocked"]).toEqual({
      allowedNext: ["Canceled"],
      requiresDocumentationFor: [],
      isTerminal: false,
    });
    expect(transitions["Under inspection"]).toEqual({
      allowedNext: ["Released", "Blocked", "Canceled"],
      requiresDocumentationFor: ["Released"],
      isTerminal: false,
    });
    expect(transitions["Under Analyses"]).toEqual({
      allowedNext: ["Under inspection", "Canceled"],
      requiresDocumentationFor: ["Under inspection"],
      isTerminal: false,
    });
    expect(transitions["Done"]).toEqual({
      allowedNext: [],
      requiresDocumentationFor: [],
      isTerminal: true,
    });
    expect(transitions["Canceled"]).toEqual({
      allowedNext: [],
      requiresDocumentationFor: [],
      isTerminal: true,
    });
  });

  it("responds with the transitions wrapped in data", async () => {
    const response = mockResponse();

    await readChemicalCargoStatusTransitions(mockRequest(), response, mockNext());

    expect(response.json).toHaveBeenCalledWith({
      data: getCargoStatusTransitions(),
    });
  });
});
