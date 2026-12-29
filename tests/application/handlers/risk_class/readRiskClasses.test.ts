import readRiskClasses from "@/application/handlers/risk_class/readRiskClasses";
import RiskClassRepository from "@/infrastructure/database/repositories/risk_class/RiskClassRepository";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import { mockNext, mockRequest, mockResponse } from "../../../helpers/mockHttp";

jest.mock(
  "@/infrastructure/database/repositories/risk_class/RiskClassRepository",
  () => ({
    __esModule: true,
    default: { readAll: jest.fn() },
  }),
);

describe("readRiskClasses", () => {
  const createDate = new Date("2026-01-01T00:00:00.000Z");

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns risk classes", async () => {
    const items = [{ id: 1, description: "Explosives", create_date: createDate }];
    jest.mocked(RiskClassRepository.readAll).mockResolvedValue(items);
    const response = mockResponse();

    await readRiskClasses(mockRequest(), response, mockNext());

    expect(response.json).toHaveBeenCalledWith({ data: items });
  });

  it("returns 500 when reading risk classes fails", async () => {
    jest.mocked(RiskClassRepository.readAll).mockRejectedValue(new Error("db error"));
    const response = mockResponse();

    await readRiskClasses(mockRequest(), response, mockNext());

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      error: ERROR_MESSAGES.UNEXPECTED_ERROR,
    });
  });
});
