import readCompatibilityGroups from "@/application/handlers/compatibility_group/readCompatibilityGroups";
import CompatibilityGroupRepository from "@/infrastructure/database/repositories/compatibility_group/CompatibilityGroupRepository";
import ERROR_MESSAGES from "@/utils/errorsMessages";
import { mockNext, mockRequest, mockResponse } from "../../../helpers/mockHttp";

jest.mock(
  "@/infrastructure/database/repositories/compatibility_group/CompatibilityGroupRepository",
  () => ({
    __esModule: true,
    default: { readAll: jest.fn() },
  }),
);

describe("readCompatibilityGroups", () => {
  const createDate = new Date("2026-01-01T00:00:00.000Z");

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns compatibility groups", async () => {
    const items = [{ id: 1, description: "Flammables", create_date: createDate }];
    jest.mocked(CompatibilityGroupRepository.readAll).mockResolvedValue(items);
    const response = mockResponse();

    await readCompatibilityGroups(mockRequest(), response, mockNext());

    expect(response.json).toHaveBeenCalledWith({ data: items });
  });

  it("returns 500 when reading compatibility groups fails", async () => {
    jest
      .mocked(CompatibilityGroupRepository.readAll)
      .mockRejectedValue(new Error("db error"));
    const response = mockResponse();

    await readCompatibilityGroups(mockRequest(), response, mockNext());

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      error: ERROR_MESSAGES.UNEXPECTED_ERROR,
    });
  });
});
