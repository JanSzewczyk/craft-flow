import { expect, waitFor } from "storybook/test";
import preview from "~/.storybook/preview";
import { PLANS } from "~/features/billing/constants";
import { OnboardingSuccess } from "./onboarding-success";

const premiumPlan = PLANS.find((p) => p.id === "premium")!;
const basicPlan = PLANS.find((p) => p.id === "basic")!;

const meta = preview.meta({
  component: OnboardingSuccess,
  parameters: {
    layout: "fullscreen"
  },
  title: "Features/Onboarding/Onboarding Success"
});

export const AllFeatures = meta.story({
  args: {
    companyName: "Stolarnia u Jana",
    features: { branding: true, whitelabelEmails: true },
    hasBranding: true,
    hasEmail: true,
    plan: premiumPlan,
    templateCount: 5
  },
  name: "All Features"
});

AllFeatures.test("Renders all expected content", async ({ canvas }) => {
  await waitFor(async () => {
    await expect(canvas.getByRole("heading", { name: /Twój warsztat jest gotowy!/i })).toBeVisible();
    await expect(canvas.getByRole("link", { name: /Otwórz Dashboard/ })).toBeVisible();
    await expect(canvas.getByText(/Stworzyliśmy dla Ciebie Projekt Demo/)).toBeVisible();
    await expect(canvas.getByText("Premium")).toBeVisible();
    await expect(canvas.getByText("Stolarnia u Jana")).toBeVisible();
    await expect(canvas.getByText("Skonfigurowano")).toBeVisible();
    await expect(canvas.getByText("5 etapów gotowych")).toBeVisible();
    await expect(canvas.getByText("Szablon zapisany")).toBeVisible();
    await expect(canvas.getByRole("link", { name: /Przejdź do konfiguracji warsztatu/i })).toBeVisible();
  });
});

export const BasicPlan = meta.story({
  args: {
    companyName: "Warsztat ABC",
    features: { branding: false, whitelabelEmails: false },
    hasBranding: false,
    hasEmail: false,
    plan: basicPlan,
    templateCount: 3
  },
  name: "Basic Plan"
});

BasicPlan.test("Renders basic plan content without branding and email steps", async ({ canvas }) => {
  await waitFor(async () => {
    await expect(canvas.getByText("Basic")).toBeVisible();
    await expect(canvas.getByText("Warsztat ABC")).toBeVisible();
    await expect(canvas.getByText("3 etapów gotowych")).toBeVisible();
    // Branding and email steps are hidden for basic plan (features.branding = false, features.whitelabelEmails = false)
    await expect(canvas.queryByText("Skonfigurowano")).toBeNull();
    await expect(canvas.queryByText("Szablon zapisany")).toBeNull();
  });
});
