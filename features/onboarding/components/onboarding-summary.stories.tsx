import { expect, fn, waitFor } from "storybook/test";
import preview from "~/.storybook/preview";
import { PLANS, PlanId } from "~/features/billing/constants";
import { OnboardingSummary } from "./onboarding-summary";

const premiumPlan = PLANS.find((p) => p.id === PlanId.PREMIUM)!;
const basicPlan = PLANS.find((p) => p.id === PlanId.BASIC)!;

const baseOnboardingState = {
  completed: false,
  completedAt: null,
  contractorId: "contractor-1",
  createdAt: new Date("2024-01-15T09:00:00Z"),
  currentStep: "/onboarding/summary",
  updatedAt: new Date("2024-01-15T10:00:00Z")
};

const fullOnboardingState = {
  ...baseOnboardingState,
  branding: {
    brandColor: "#2563EB",
    logoUrl: null
  },
  companyDetails: {
    address: null,
    companyName: "Stolarnia u Jana",
    email: "jan@stolarnia.pl",
    industry: "stolarstwo",
    nip: null,
    phone: "+48 123 456 789",
    regon: null
  },
  emailConfig: {
    emailBody: "Drogi kliencie, witamy w systemie.",
    emailSubject: "Witamy w naszym portalu"
  },
  templateConfig: {
    description: null,
    name: "Mój szablon",
    steps: [
      { description: null, title: "Wycena" },
      { description: null, title: "Pomiary" },
      { description: null, title: "Realizacja" }
    ]
  }
};

const basicOnboardingState = {
  ...baseOnboardingState,
  branding: null,
  companyDetails: {
    address: null,
    companyName: "Mała Firma",
    email: "kontakt@malafirma.pl",
    industry: "remonty",
    nip: null,
    phone: "+48 987 654 321",
    regon: null
  },
  emailConfig: null,
  templateConfig: {
    description: null,
    name: "Standardowy szablon",
    steps: [
      { description: null, title: "Wycena" },
      { description: null, title: "Realizacja" }
    ]
  }
};

const meta = preview.meta({
  args: {
    onBackAction: fn(),
    onFinalizeAction: fn(async () => ({ data: null, success: true as const })) as never
  },
  component: OnboardingSummary,
  parameters: {
    layout: "padded"
  },
  title: "Features/Onboarding/Onboarding Summary"
});

export const AllFeatures = meta.story({
  args: {
    onboardingState: fullOnboardingState,
    plan: premiumPlan,
    planFeatures: { branding: true, whitelabelEmails: true }
  }
});

AllFeatures.test("Renders all expected content", async ({ canvas }) => {
  await expect(canvas.getByText("Stolarnia u Jana")).toBeVisible();
  await expect(canvas.getByText("Stolarstwo")).toBeVisible();
  await expect(canvas.getByText("Premium")).toBeVisible();
  await expect(canvas.getByText("Wygląd Portalu")).toBeVisible();
  await expect(canvas.getByText("Proces Pracy")).toBeVisible();
  await expect(canvas.getByText("Komunikacja")).toBeVisible();
  await expect(canvas.getByRole("button", { name: /uruchom projekt/i })).toBeVisible();
  await expect(canvas.getByRole("button", { name: /wróć/i })).toBeVisible();
});

AllFeatures.test("Template steps are visible in the summary", async ({ canvas }) => {
  await expect(canvas.getByText("Wycena")).toBeVisible();
  await expect(canvas.getByText("Pomiary")).toBeVisible();
  await expect(canvas.getByText("Realizacja")).toBeVisible();
});

AllFeatures.test("Clicking Uruchom projekt calls onFinalizeAction", async ({ canvas, userEvent, args }) => {
  const finalizeButton = canvas.getByRole("button", { name: /uruchom projekt/i });
  await userEvent.click(finalizeButton);

  await waitFor(async () => {
    await expect(args.onFinalizeAction).toHaveBeenCalledOnce();
  });
});

AllFeatures.test("Clicking Wróć calls onBackAction", async ({ canvas, userEvent, args }) => {
  const backButton = canvas.getByRole("button", { name: /wróć/i });
  await userEvent.click(backButton);
  await waitFor(async () => {
    await expect(args.onBackAction).toHaveBeenCalledOnce();
  });
});

export const BasicPlan = meta.story({
  args: {
    onboardingState: basicOnboardingState,
    plan: basicPlan,
    planFeatures: { branding: false, whitelabelEmails: false }
  }
});

BasicPlan.test("Renders company name and Basic plan badge", async ({ canvas }) => {
  await expect(canvas.getByText("Mała Firma")).toBeVisible();
  await expect(canvas.getByText("Basic")).toBeVisible();
});

BasicPlan.test("Branding section is not visible for basic plan", async ({ canvas }) => {
  const brandingSection = canvas.queryByText("Wygląd Portalu");
  await expect(brandingSection).toBeNull();
});

BasicPlan.test("Email section is not visible for basic plan", async ({ canvas }) => {
  const emailSection = canvas.queryByText("Komunikacja");
  await expect(emailSection).toBeNull();
});

BasicPlan.test("Template section is still visible for basic plan", async ({ canvas }) => {
  await expect(canvas.getByText("Proces Pracy")).toBeVisible();
});

BasicPlan.test("Clicking Wróć calls onBackAction", async ({ canvas, userEvent, args }) => {
  const backButton = canvas.getByRole("button", { name: /wróć/i });
  await userEvent.click(backButton);
  await waitFor(async () => {
    await expect(args.onBackAction).toHaveBeenCalledOnce();
  });
});
