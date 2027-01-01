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

import { submitTemplateAction } from "~/features/onboarding/server/actions/submit-template";
import { onboardingStateBuilder } from "~/features/onboarding/test/builders";
import { templateFormBuilder } from "~/features/templates/test/builders";

const mockState = onboardingStateBuilder.one({ overrides: { currentStep: "/onboarding/template" } });
const mockConfig = { nextStep: "/onboarding/email" };
const dbError = { code: "unknown", message: "DB error" };
const templateData = templateFormBuilder.one();

describe("submitTemplateAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.getOnboardingPlanConfig.mockResolvedValue(mockConfig);
    mocks.updateStepData.mockResolvedValue([null, {}]);
  });

  test("returns error when no active plan found", async () => {
    mocks.getOnboardingPlanConfig.mockResolvedValue(null);

    const result = await submitTemplateAction(templateData, mockState);

    expect(result).toEqual({ error: "Nie znaleziono aktywnego planu", success: false });
    expect(mocks.updateStepData).not.toHaveBeenCalled();
  });

  test("returns error when updateStepData fails", async () => {
    mocks.updateStepData.mockResolvedValue([dbError, null]);

    const result = await submitTemplateAction(templateData, mockState);

    expect(result).toEqual({ error: "Nie udało się zapisać konfiguracji szablonu", success: false });
  });

  test("redirects to next step on success", async () => {
    await submitTemplateAction(templateData, mockState);

    expect(mocks.updateStepData).toHaveBeenCalledWith(
      expect.objectContaining({
        contractorId: mockState.contractorId,
        stepData: expect.objectContaining({ templateConfig: templateData })
      })
    );
    expect(mocks.redirect).toHaveBeenCalledWith(mockConfig.nextStep);
  });
});
