import "server-only";

import type { Plan } from "~/features/billing/constants";
import { detectClerkPlan, getPlanById, getPlanFeatures, type PlanFeatureFlags } from "~/features/billing/server";
import { OnboardingStep } from "~/features/onboarding/constants/onboarding-steps";

type FirstOnboardingStep = typeof OnboardingStep.COMPANY_DETAILS;
type LastOnboardingStep = typeof OnboardingStep.SUMMARY;
type MiddleOnboardingStep =
  typeof OnboardingStep.BRANDING | typeof OnboardingStep.TEMPLATE | typeof OnboardingStep.EMAIL;

export type StepConfig = {
  step: OnboardingStep;
  label: string;
};

type BaseOnboardingPlanConfig = {
  plan: Plan;
  features: PlanFeatureFlags;
  currentStep: OnboardingStep;
  /** The step the user requested — may differ from `currentStep` if it was redirected. */
  requestedStep: OnboardingStep;
  /** `true` when `requestedStep` was not active for this plan and got corrected. */
  wasRedirected: boolean;
  steps: Array<StepConfig>;
  firstStep: OnboardingStep;
  lastStep: OnboardingStep;
  isStepActive(step: OnboardingStep): boolean;
};

type FirstStepConfig = BaseOnboardingPlanConfig & {
  previousStep: null;
  nextStep: OnboardingStep;
};

type LastStepConfig = BaseOnboardingPlanConfig & {
  nextStep: null;
  previousStep: OnboardingStep;
};

type MiddleStepConfig = BaseOnboardingPlanConfig & {
  nextStep: OnboardingStep;
  previousStep: OnboardingStep;
};

export type OnboardingPlanConfig = FirstStepConfig | LastStepConfig | MiddleStepConfig;

export type OnboardingPlanBaseConfig = Omit<
  BaseOnboardingPlanConfig,
  "currentStep" | "requestedStep" | "wasRedirected"
>;

/**
 * All possible onboarding steps in order.
 * Steps with a `condition` are included only when the condition returns true.
 */
const STEP_PIPELINE: ReadonlyArray<StepConfig & { condition?(features: PlanFeatureFlags): boolean }> = [
  { label: "Firma", step: OnboardingStep.COMPANY_DETAILS },
  { condition: (f) => f.branding, label: "Branding", step: OnboardingStep.BRANDING },
  { label: "Szablony", step: OnboardingStep.TEMPLATE },
  { condition: (f) => f.whitelabelEmails, label: "E-mail", step: OnboardingStep.EMAIL },
  { label: "Podsumowanie", step: OnboardingStep.SUMMARY }
];

/** Index of a step in the full (unfiltered) pipeline — used for fallback resolution. */
const PIPELINE_ORDER = new Map(STEP_PIPELINE.map((entry, i) => [entry.step, i]));

function resolveActiveSteps(features: PlanFeatureFlags): Array<StepConfig> {
  return STEP_PIPELINE.filter((entry) => !entry.condition || entry.condition(features)).map(({ step, label }) => ({
    label,
    step
  }));
}

/**
 * When the requested step is not active, find the closest preceding active step.
 * Falls back to the first active step if nothing precedes it.
 */
function resolveClosestActiveStep(requestedStep: OnboardingStep, activeSteps: Array<StepConfig>): OnboardingStep {
  const requestedOrder = PIPELINE_ORDER.get(requestedStep) ?? 0;

  // Walk active steps in reverse — first one whose pipeline order is <= requested wins.
  for (let i = activeSteps.length - 1; i >= 0; i--) {
    const activeOrder = PIPELINE_ORDER.get(activeSteps[i]!.step) ?? 0;
    if (activeOrder <= requestedOrder) {
      return activeSteps[i]!.step;
    }
  }

  return activeSteps[0]!.step;
}

/**
 * Detects the user's Clerk plan and returns full onboarding configuration
 * for the given `currentStep`.
 *
 * If `currentStep` is not active for the plan (e.g. branding on Basic),
 * `currentStep` is corrected to the closest preceding active step
 * and `wasRedirected` is set to `true`.
 *
 * Called without `currentStep` — returns plan/features/steps without
 * any step-navigation context (`currentStep`, `requestedStep`, `wasRedirected`,
 * `nextStep`, `previousStep` are omitted).
 *
 * Returns `null` when the user has no active plan.
 */
export async function getOnboardingPlanConfig(): Promise<OnboardingPlanBaseConfig | null>;
export async function getOnboardingPlanConfig(currentStep: FirstOnboardingStep): Promise<FirstStepConfig | null>;
export async function getOnboardingPlanConfig(currentStep: LastOnboardingStep): Promise<LastStepConfig | null>;
export async function getOnboardingPlanConfig(currentStep: MiddleOnboardingStep): Promise<MiddleStepConfig | null>;
export async function getOnboardingPlanConfig(currentStep: OnboardingStep): Promise<OnboardingPlanConfig | null>;
export async function getOnboardingPlanConfig(
  currentStep?: OnboardingStep
): Promise<OnboardingPlanConfig | OnboardingPlanBaseConfig | null> {
  const planId = await detectClerkPlan();
  if (!planId) return null;

  const plan = getPlanById(planId);
  if (!plan) return null;

  const { features } = await getPlanFeatures();

  const steps = resolveActiveSteps(features);
  const stepIndex = new Map(steps.map((s, i) => [s.step, i]));

  const base: OnboardingPlanBaseConfig = {
    features,
    firstStep: steps[0]!.step,
    isStepActive(step: OnboardingStep): boolean {
      return stepIndex.has(step);
    },
    lastStep: steps[steps.length - 1]!.step,
    plan,
    steps
  };

  if (!currentStep) {
    return base;
  }

  const isActive = stepIndex.has(currentStep);
  const resolvedStep = isActive ? currentStep : resolveClosestActiveStep(currentStep, steps);
  const resolvedIdx = stepIndex.get(resolvedStep)!;

  return {
    ...base,
    currentStep: resolvedStep,
    nextStep: resolvedIdx < steps.length - 1 ? steps[resolvedIdx + 1]!.step : null,
    previousStep: resolvedIdx > 0 ? steps[resolvedIdx - 1]!.step : null,
    requestedStep: currentStep,
    wasRedirected: !isActive
  } as OnboardingPlanConfig;
}
