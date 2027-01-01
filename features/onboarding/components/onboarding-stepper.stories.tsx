import { expect } from "storybook/test";
import preview from "~/.storybook/preview";
import { OnboardingStep } from "~/features/onboarding/constants/onboarding-steps";
import { OnboardingStepper } from "./onboarding-stepper";

const meta = preview.meta({
  args: {
    children: "Step content"
  },
  component: OnboardingStepper,
  parameters: {
    layout: "padded",
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/onboarding/company-details"
      }
    }
  },
  title: "Features/Onboarding/Onboarding Stepper"
});

export const FirstStep = meta.story({
  args: {
    steps: [
      { label: "Firma", step: OnboardingStep.COMPANY_DETAILS },
      { label: "Szablony", step: OnboardingStep.TEMPLATE },
      { label: "Podsumowanie", step: OnboardingStep.SUMMARY }
    ]
  },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/onboarding/company-details"
      }
    }
  }
});

FirstStep.test("Renders all expected step labels", async ({ canvas }) => {
  await expect(canvas.getByText("Firma")).toBeVisible();
  await expect(canvas.getByText("Szablony")).toBeVisible();
  await expect(canvas.getByText("Podsumowanie")).toBeVisible();
});

FirstStep.test("Stepper navigation has correct aria-label", async ({ canvas }) => {
  const nav = canvas.getByLabelText("Onboarding stepper");
  await expect(nav).toBeVisible();
});

FirstStep.test("Children content is rendered inside stepper panel", async ({ canvas }) => {
  await expect(canvas.getByText("Step content")).toBeVisible();
});

export const TemplateStep = meta.story({
  args: {
    steps: [
      { label: "Firma", step: OnboardingStep.COMPANY_DETAILS },
      { label: "Szablony", step: OnboardingStep.TEMPLATE },
      { label: "Podsumowanie", step: OnboardingStep.SUMMARY }
    ]
  },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/onboarding/template"
      }
    }
  }
});

export const WithAllSteps = meta.story({
  args: {
    steps: [
      { label: "Firma", step: OnboardingStep.COMPANY_DETAILS },
      { label: "Branding", step: OnboardingStep.BRANDING },
      { label: "Szablony", step: OnboardingStep.TEMPLATE },
      { label: "E-mail", step: OnboardingStep.EMAIL },
      { label: "Podsumowanie", step: OnboardingStep.SUMMARY }
    ]
  },
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/onboarding/branding"
      }
    }
  }
});

WithAllSteps.test("Renders all five step labels", async ({ canvas }) => {
  await expect(canvas.getByText("Firma")).toBeVisible();
  await expect(canvas.getByText("Branding")).toBeVisible();
  await expect(canvas.getByText("Szablony")).toBeVisible();
  await expect(canvas.getByText("E-mail")).toBeVisible();
  await expect(canvas.getByText("Podsumowanie")).toBeVisible();
});
