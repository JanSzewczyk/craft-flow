const mocks = vi.hoisted(() => ({
  setUserMetadata: vi.fn()
}));

vi.mock("../api/set-user-metadata", () => ({ setUserMetadata: mocks.setUserMetadata }));

import { ClerkServiceError } from "~/lib/clerk/errors";

import { completeSignUp } from "./complete-sign-up";

beforeEach(() => {
  vi.resetAllMocks();
});

describe("completeSignUp", () => {
  describe("validation", () => {
    test("returns error when userId is empty string", async () => {
      const result = await completeSignUp("");
      expect(result).toEqual({ error: "Invalid user ID provided.", success: false });
      expect(mocks.setUserMetadata).not.toHaveBeenCalled();
    });

    test("returns error when userId is whitespace", async () => {
      const result = await completeSignUp("   ");
      expect(result).toEqual({ error: "Invalid user ID provided.", success: false });
      expect(mocks.setUserMetadata).not.toHaveBeenCalled();
    });
  });

  describe("service failure", () => {
    test("returns Polish error message when setUserMetadata fails with unknown error", async () => {
      mocks.setUserMetadata.mockResolvedValue([ClerkServiceError.unknown(), null]);
      const result = await completeSignUp("user-123");
      expect(result).toEqual({
        error: "Nie udało się dokończyć rejestracji. Spróbuj ponownie później.",
        success: false
      });
    });

    test("returns Polish error message when setUserMetadata fails with network error", async () => {
      mocks.setUserMetadata.mockResolvedValue([ClerkServiceError.network(), null]);
      const result = await completeSignUp("user-123");
      expect(result).toEqual({
        error: "Nie udało się dokończyć rejestracji. Spróbuj ponownie później.",
        success: false
      });
    });

    test("returns Polish error message when setUserMetadata fails with unauthorized error", async () => {
      mocks.setUserMetadata.mockResolvedValue([ClerkServiceError.unauthorized(), null]);
      const result = await completeSignUp("user-123");
      expect(result).toEqual({
        error: "Nie udało się dokończyć rejestracji. Spróbuj ponownie później.",
        success: false
      });
    });
  });

  describe("success", () => {
    test("returns success with data true when setUserMetadata succeeds", async () => {
      mocks.setUserMetadata.mockResolvedValue([null, undefined]);
      const result = await completeSignUp("user-123");
      expect(result).toEqual({ data: true, success: true });
    });

    test("calls setUserMetadata with CONTRACTOR role and onboardingComplete false", async () => {
      mocks.setUserMetadata.mockResolvedValue([null, undefined]);
      await completeSignUp("user-123");
      expect(mocks.setUserMetadata).toHaveBeenCalledWith("user-123", {
        onboardingComplete: false,
        roles: ["CONTRACTOR"]
      });
    });

    test("passes the given userId to setUserMetadata", async () => {
      mocks.setUserMetadata.mockResolvedValue([null, undefined]);
      await completeSignUp("clerk_user_abc");
      expect(mocks.setUserMetadata).toHaveBeenCalledWith("clerk_user_abc", expect.any(Object));
    });
  });
});
