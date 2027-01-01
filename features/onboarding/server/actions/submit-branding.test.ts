const mocks = vi.hoisted(() => ({
  getOnboardingPlanConfig: vi.fn(),
  redirect: vi.fn(),
  updateStepData: vi.fn()
}));

vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("~/features/onboarding/server/services/step-service", () => ({
  getOnboardingPlanConfig: mocks.getOnboardingPlanConfig
}));
vi.mock("~/features/onboarding/server/db", () => ({
  updateStepData: mocks.updateStepData
}));

import { submitBrandingAction } from "~/features/onboarding/server/actions/submit-branding";
import { brandingFormBuilder, onboardingStateBuilder } from "~/features/onboarding/test/builders";

const mockState = onboardingStateBuilder.one({ overrides: { currentStep: "/onboarding/branding" } });
const mockConfig = { nextStep: "/onboarding/template" };
const dbError = { code: "unknown", message: "DB error" };
const brandingData = brandingFormBuilder.one();

describe("submitBrandingAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.getOnboardingPlanConfig.mockResolvedValue(mockConfig);
    mocks.updateStepData.mockResolvedValue([null, {}]);
  });

  test("returns error when no active plan found", async () => {
    mocks.getOnboardingPlanConfig.mockResolvedValue(null);

    const result = await submitBrandingAction(brandingData, mockState);

    expect(result).toEqual({ error: "Nie znaleziono aktywnego planu", success: false });
    expect(mocks.updateStepData).not.toHaveBeenCalled();
  });

  test("returns error when updateStepData fails", async () => {
    mocks.updateStepData.mockResolvedValue([dbError, null]);

    const result = await submitBrandingAction(brandingData, mockState);

    expect(result).toEqual({ error: "Nie udało się zapisać danych brandingu", success: false });
  });

  test("redirects to next step on success", async () => {
    await submitBrandingAction(brandingData, mockState);

    expect(mocks.updateStepData).toHaveBeenCalledWith(
      expect.objectContaining({
        contractorId: mockState.contractorId,
        stepData: expect.objectContaining({ branding: brandingData })
      })
    );
    expect(mocks.redirect).toHaveBeenCalledWith(mockConfig.nextStep);
  });
});
