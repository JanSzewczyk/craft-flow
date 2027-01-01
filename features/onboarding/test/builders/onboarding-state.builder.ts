import { faker } from "@faker-js/faker";
import { build, oneOf, sequence } from "mimicry-js";
import { OnboardingStep } from "~/features/onboarding/constants/onboarding-steps";
import type { OnboardingState } from "~/features/onboarding/server/db/schema";
import { templateFormBuilder } from "~/features/templates/test/builders";

import { brandingFormBuilder } from "./branding-form.builder";
import { companyDetailsFormBuilder } from "./company-details-form.builder";
import { emailFormBuilder } from "./email-form.builder";

const ONBOARDING_STEPS = Object.values(OnboardingStep);

/**
 * Builder for OnboardingState test data.
 *
 * @example
 * const state = onboardingStateBuilder.one();
 *
 * @example
 * const state = onboardingStateBuilder.one({
 *   overrides: { currentStep: "/onboarding/email" }
 * });
 *
 * @example
 * const state = onboardingStateBuilder.one({ traits: "withAllData" });
 *
 * @example
 * const state = onboardingStateBuilder.one({ traits: "completed" });
 */
export const onboardingStateBuilder = build<OnboardingState>({
  fields: {
    branding: null,
    companyDetails: null,
    completed: false,
    completedAt: null,
    contractorId: sequence((n) => `user-${n}`),
    createdAt: () => faker.date.past(),
    currentStep: oneOf(...ONBOARDING_STEPS),
    emailConfig: null,
    templateConfig: null,
    updatedAt: () => faker.date.recent()
  },
  traits: {
    completed: {
      overrides: {
        completed: true,
        completedAt: () => faker.date.recent()
      }
    },
    withAllData: {
      overrides: {
        branding: () => brandingFormBuilder.one(),
        companyDetails: () => companyDetailsFormBuilder.one(),
        emailConfig: () => emailFormBuilder.one(),
        templateConfig: () => templateFormBuilder.one()
      }
    }
  }
});
