export const OnboardingStep = {
  BRANDING: "/onboarding/branding",
  COMPANY_DETAILS: "/onboarding/company-details",
  EMAIL: "/onboarding/email",
  PLANS: "/onboarding/plans",
  SUMMARY: "/onboarding/summary",
  TEMPLATE: "/onboarding/template"
} as const;

export type OnboardingStep = (typeof OnboardingStep)[keyof typeof OnboardingStep];
