const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  createTemplate: vi.fn(),
  getCachedOnboardingState: vi.fn(),
  getOnboardingPlanConfig: vi.fn(),
  markOnboardingComplete: vi.fn(),
  redirect: vi.fn(),
  setUserMetadata: vi.fn(),
  upsertContractorProfile: vi.fn(),
  upsertEmailTemplate: vi.fn()
}));

vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.auth }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("~/features/onboarding/server", () => ({ getOnboardingPlanConfig: mocks.getOnboardingPlanConfig }));
vi.mock("~/features/onboarding/server/db", () => ({
  getCachedOnboardingState: mocks.getCachedOnboardingState,
  markOnboardingComplete: mocks.markOnboardingComplete
}));
vi.mock("~/features/contractor/server/db", () => ({
  EmailTemplateType: { WELCOME: "welcome" },
  upsertContractorProfile: mocks.upsertContractorProfile,
  upsertEmailTemplate: mocks.upsertEmailTemplate
}));
vi.mock("~/features/templates/server/db", () => ({ createTemplate: mocks.createTemplate }));
vi.mock("~/features/auth/server/api/set-user-metadata", () => ({ setUserMetadata: mocks.setUserMetadata }));
vi.mock("~/features/auth/constants/roles", () => ({ Role: { CONTRACTOR: "CONTRACTOR" } }));

import { finalizeOnboardingAction } from "~/features/onboarding/server/actions/finalize-onboarding";
import { onboardingStateBuilder } from "~/features/onboarding/test/builders";

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const validState = onboardingStateBuilder.one({
  overrides: { currentStep: "/onboarding/summary" },
  traits: "withAllData"
});

const premiumConfig = {
  features: { branding: true, whitelabelEmails: true },
  plan: { id: "premium", name: "Premium" }
};

const basicConfig = {
  features: { branding: false, whitelabelEmails: false },
  plan: { id: "basic", name: "Basic" }
};

const dbError = { code: "unknown", message: "DB error" };

// ─── Default happy-path setup ─────────────────────────────────────────────────

function setupHappyPath(config = premiumConfig, state = validState) {
  mocks.auth.mockResolvedValue({ isAuthenticated: true, userId: "user-123" });
  mocks.getOnboardingPlanConfig.mockResolvedValue(config);
  mocks.getCachedOnboardingState.mockResolvedValue([null, state]);
  mocks.upsertContractorProfile.mockResolvedValue([null, {}]);
  mocks.upsertEmailTemplate.mockResolvedValue([null, {}]);
  mocks.createTemplate.mockResolvedValue([null, {}]);
  mocks.markOnboardingComplete.mockResolvedValue([null, {}]);
  mocks.setUserMetadata.mockResolvedValue([null, {}]);
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("finalizeOnboardingAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  // ── Auth guard ──────────────────────────────────────────────────────────────

  test("returns error when unauthenticated", async () => {
    mocks.auth.mockResolvedValue({ isAuthenticated: false, userId: null });

    const result = await finalizeOnboardingAction();

    expect(result).toEqual({ error: "Nie jesteś zalogowany", success: false });
    expect(mocks.getOnboardingPlanConfig).not.toHaveBeenCalled();
  });

  // ── Plan check ──────────────────────────────────────────────────────────────

  test("returns error when no active plan", async () => {
    mocks.auth.mockResolvedValue({ isAuthenticated: true, userId: "user-123" });
    mocks.getOnboardingPlanConfig.mockResolvedValue(null);

    const result = await finalizeOnboardingAction();

    expect(result).toEqual({ error: "Nie znaleziono aktywnego planu", success: false });
    expect(mocks.getCachedOnboardingState).not.toHaveBeenCalled();
  });

  // ── State fetch ─────────────────────────────────────────────────────────────

  test("returns error when getCachedOnboardingState fails", async () => {
    mocks.auth.mockResolvedValue({ isAuthenticated: true, userId: "user-123" });
    mocks.getOnboardingPlanConfig.mockResolvedValue(premiumConfig);
    mocks.getCachedOnboardingState.mockResolvedValue([dbError, null]);

    const result = await finalizeOnboardingAction();

    expect(result).toEqual({ error: "Nie znaleziono stanu onboardingu", success: false });
    expect(mocks.upsertContractorProfile).not.toHaveBeenCalled();
  });

  // ── Schema validation ───────────────────────────────────────────────────────

  test("returns error when state fails schema validation (companyDetails missing)", async () => {
    mocks.auth.mockResolvedValue({ isAuthenticated: true, userId: "user-123" });
    mocks.getOnboardingPlanConfig.mockResolvedValue(premiumConfig);
    mocks.getCachedOnboardingState.mockResolvedValue([null, { ...validState, companyDetails: null }]);

    const result = await finalizeOnboardingAction();

    expect(result).toEqual({ error: "Niekompletne dane onboardingu", success: false });
    expect(mocks.upsertContractorProfile).not.toHaveBeenCalled();
  });

  test("returns error when state fails schema validation (templateConfig missing)", async () => {
    mocks.auth.mockResolvedValue({ isAuthenticated: true, userId: "user-123" });
    mocks.getOnboardingPlanConfig.mockResolvedValue(premiumConfig);
    mocks.getCachedOnboardingState.mockResolvedValue([null, { ...validState, templateConfig: null }]);

    const result = await finalizeOnboardingAction();

    expect(result).toEqual({ error: "Niekompletne dane onboardingu", success: false });
  });

  // ── Contractor profile ──────────────────────────────────────────────────────

  test("returns error when upsertContractorProfile fails", async () => {
    setupHappyPath();
    mocks.upsertContractorProfile.mockResolvedValue([dbError, null]);

    const result = await finalizeOnboardingAction();

    expect(result).toEqual({ error: "Nie udało się zapisać profilu firmy", success: false });
    expect(mocks.upsertEmailTemplate).not.toHaveBeenCalled();
  });

  // ── Email template (premium) ────────────────────────────────────────────────

  test("returns error when upsertEmailTemplate fails (premium plan)", async () => {
    setupHappyPath(premiumConfig);
    mocks.upsertEmailTemplate.mockResolvedValue([dbError, null]);

    const result = await finalizeOnboardingAction();

    expect(result).toEqual({ error: "Nie udało się zapisać szablonu e-mail", success: false });
    expect(mocks.createTemplate).not.toHaveBeenCalled();
  });

  test("does NOT call upsertEmailTemplate for basic plan (no whitelabel emails)", async () => {
    setupHappyPath(basicConfig);

    await finalizeOnboardingAction();

    expect(mocks.upsertEmailTemplate).not.toHaveBeenCalled();
    expect(mocks.redirect).toHaveBeenCalledWith("/onboarding/success");
  });

  // ── Template creation ───────────────────────────────────────────────────────

  test("returns error when createTemplate fails", async () => {
    setupHappyPath();
    mocks.createTemplate.mockResolvedValue([dbError, null]);

    const result = await finalizeOnboardingAction();

    expect(result).toEqual({ error: "Nie udało się zapisać szablonu", success: false });
    expect(mocks.markOnboardingComplete).not.toHaveBeenCalled();
  });

  // ── Mark complete ───────────────────────────────────────────────────────────

  test("returns error when markOnboardingComplete fails", async () => {
    setupHappyPath();
    mocks.markOnboardingComplete.mockResolvedValue([dbError, null]);

    const result = await finalizeOnboardingAction();

    expect(result).toEqual({ error: "Nie udało się zakończyć onboardingu", success: false });
  });

  // ── User metadata ───────────────────────────────────────────────────────────

  test("returns error when setUserMetadata fails", async () => {
    setupHappyPath();
    mocks.setUserMetadata.mockResolvedValue([dbError, null]);

    const result = await finalizeOnboardingAction();

    expect(result).toEqual({ error: "Nie udało się zaktualizować profilu", success: false });
  });

  // ── Happy paths ─────────────────────────────────────────────────────────────

  test("premium plan: calls all services and redirects to /onboarding/success", async () => {
    setupHappyPath(premiumConfig);

    await finalizeOnboardingAction();

    expect(mocks.upsertContractorProfile).toHaveBeenCalledOnce();
    expect(mocks.upsertEmailTemplate).toHaveBeenCalledOnce();
    expect(mocks.createTemplate).toHaveBeenCalledOnce();
    expect(mocks.markOnboardingComplete).toHaveBeenCalledOnce();
    expect(mocks.setUserMetadata).toHaveBeenCalledOnce();
    expect(mocks.redirect).toHaveBeenCalledWith("/onboarding/success");
  });

  test("premium plan: merges branding into contractor profile", async () => {
    setupHappyPath(premiumConfig);

    await finalizeOnboardingAction();

    expect(mocks.upsertContractorProfile).toHaveBeenCalledWith(
      expect.objectContaining({
        contractorId: "user-123",
        data: expect.objectContaining({
          brandColor: validState.branding!.brandColor,
          companyName: validState.companyDetails!.companyName,
          logoUrl: validState.branding!.logoUrl
        })
      })
    );
  });

  test("basic plan: does NOT merge branding into contractor profile", async () => {
    setupHappyPath(basicConfig);

    await finalizeOnboardingAction();

    const callArgs = mocks.upsertContractorProfile.mock.calls[0]?.[0]?.data;
    expect(callArgs).not.toHaveProperty("brandColor");
    expect(callArgs).not.toHaveProperty("logoUrl");
    expect(callArgs).toHaveProperty("companyName", validState.companyDetails!.companyName);
  });

  test("calls setUserMetadata with CONTRACTOR role and onboardingComplete=true", async () => {
    setupHappyPath(premiumConfig);

    await finalizeOnboardingAction();

    expect(mocks.setUserMetadata).toHaveBeenCalledWith("user-123", {
      onboardingComplete: true,
      roles: ["CONTRACTOR"]
    });
  });

  test("createTemplate receives correct template data", async () => {
    setupHappyPath(premiumConfig);

    await finalizeOnboardingAction();

    expect(mocks.createTemplate).toHaveBeenCalledWith(
      expect.objectContaining({
        contractorId: "user-123",
        createTemplateData: expect.objectContaining({
          description: validState.templateConfig!.description,
          name: validState.templateConfig!.name,
          steps: validState.templateConfig!.steps.map((s, i) => ({
            description: s.description ?? null,
            orderIndex: i,
            title: s.title
          }))
        })
      })
    );
  });
});
