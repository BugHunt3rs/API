import readTechnicalManagers from "@/application/handlers/technical_manager/readTechnicalManagers";
import TechnicalManagerRepository from "@/infrastructure/database/repositories/technical_manager/TechnicalManagerRepository";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import { mockNext, mockRequest, mockResponse } from "../../../helpers/mockHttp";

jest.mock(
  "@/infrastructure/database/repositories/technical_manager/TechnicalManagerRepository",
  () => ({
    __esModule: true,
    default: { readAll: jest.fn() },
  }),
);

describe("readTechnicalManagers", () => {
  const createDate = new Date("2026-01-01T00:00:00.000Z");

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns technical managers", async () => {
    const items = [{ id: 1, name: "Ana Souza", create_date: createDate }];
    jest.mocked(TechnicalManagerRepository.readAll).mockResolvedValue(items);
    const response = mockResponse();

    await readTechnicalManagers(mockRequest(), response, mockNext());

    expect(response.json).toHaveBeenCalledWith({ data: items });
  });

  it("returns 500 when reading technical managers fails", async () => {
    jest
      .mocked(TechnicalManagerRepository.readAll)
      .mockRejectedValue(new Error("db error"));
    const response = mockResponse();

    await readTechnicalManagers(mockRequest(), response, mockNext());

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      error: ERROR_MESSAGES.UNEXPECTED_ERROR,
    });
  });
});
