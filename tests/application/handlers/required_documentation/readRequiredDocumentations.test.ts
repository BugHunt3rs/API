import readRequiredDocumentations from "@/application/handlers/required_documentation/readRequiredDocumentations";
import RequiredDocumentationRepository from "@/infrastructure/database/repositories/required_documentation/RequiredDocumentationRepository";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import { mockNext, mockRequest, mockResponse } from "../../../helpers/mockHttp";

jest.mock(
  "@/infrastructure/database/repositories/required_documentation/RequiredDocumentationRepository",
  () => ({
    __esModule: true,
    default: { readAll: jest.fn(), readById: jest.fn() },
  }),
);

describe("readRequiredDocumentations", () => {
  const createDate = new Date("2026-01-01T00:00:00.000Z");

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns required documentations", async () => {
    const items = [
      { id: 1, description: "Safety data sheet (FISPQ)", create_date: createDate },
    ];
    jest.mocked(RequiredDocumentationRepository.readAll).mockResolvedValue(items);
    const response = mockResponse();

    await readRequiredDocumentations(mockRequest(), response, mockNext());

    expect(response.json).toHaveBeenCalledWith({ data: items });
  });

  it("returns 500 when reading required documentations fails", async () => {
    jest
      .mocked(RequiredDocumentationRepository.readAll)
      .mockRejectedValue(new Error("db error"));
    const response = mockResponse();

    await readRequiredDocumentations(mockRequest(), response, mockNext());

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      error: ERROR_MESSAGES.UNEXPECTED_ERROR,
    });
  });
});
