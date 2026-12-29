import readMeasureUnities from "@/application/handlers/measure_unity/readMeasureUnities";
import MeasureUnityRepository from "@/infrastructure/database/repositories/measure_unity/MeasureUnityRepository";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import { mockNext, mockRequest, mockResponse } from "../../../helpers/mockHttp";

jest.mock(
  "@/infrastructure/database/repositories/measure_unity/MeasureUnityRepository",
  () => ({
    __esModule: true,
    default: { readAll: jest.fn() },
  }),
);

describe("readMeasureUnities", () => {
  const createDate = new Date("2026-01-01T00:00:00.000Z");

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns measure unities", async () => {
    const items = [{ id: 1, description: "Kilogram", create_date: createDate }];
    jest.mocked(MeasureUnityRepository.readAll).mockResolvedValue(items);
    const response = mockResponse();

    await readMeasureUnities(mockRequest(), response, mockNext());

    expect(response.json).toHaveBeenCalledWith({ data: items });
  });

  it("returns 500 when reading measure unities fails", async () => {
    jest.mocked(MeasureUnityRepository.readAll).mockRejectedValue(new Error("db error"));
    const response = mockResponse();

    await readMeasureUnities(mockRequest(), response, mockNext());

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      error: ERROR_MESSAGES.UNEXPECTED_ERROR,
    });
  });
});
