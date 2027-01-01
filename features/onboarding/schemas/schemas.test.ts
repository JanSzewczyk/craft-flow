import { onboardingFormDataSchema } from "~/features/onboarding/schemas/onboarding-form-data-schema";
import { templateSchema, templateStepSchema } from "~/features/templates/schemas/template-schema";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const VALID_COMPANY = {
  address: null,
  companyName: "Stolarnia u Jana",
  email: "jan@stolarnia.pl",
  industry: "woodworking",
  nip: null,
  phone: null,
  regon: null
};
const VALID_BRANDING = { brandColor: "#2563EB", logoUrl: "https://example.com/logo.png" };
const VALID_EMAIL = { emailBody: "Treść wiadomości email", emailSubject: "Temat" };
const VALID_TEMPLATE = {
  description: null,
  name: "Szablon",
  steps: [{ description: null, title: "Etap 1" }]
};

// ─── templateStepSchema ───────────────────────────────────────────────────────

describe("templateStepSchema", () => {
  test("rejects empty title", () => {
    expect(templateStepSchema.safeParse({ description: null, title: "" }).success).toBe(false);
  });

  test("accepts valid title with null description", () => {
    expect(templateStepSchema.safeParse({ description: null, title: "Step 1" }).success).toBe(true);
  });

  test("accepts valid title with string description", () => {
    expect(templateStepSchema.safeParse({ description: "Details", title: "Step 1" }).success).toBe(true);
  });
});

// ─── templateSchema ───────────────────────────────────────────────────────────

describe("templateSchema", () => {
  test("rejects empty name", () => {
    expect(templateSchema.safeParse({ ...VALID_TEMPLATE, name: "" }).success).toBe(false);
  });

  test("rejects empty steps array", () => {
    expect(templateSchema.safeParse({ ...VALID_TEMPLATE, steps: [] }).success).toBe(false);
  });

  test("accepts null description", () => {
    expect(templateSchema.safeParse({ ...VALID_TEMPLATE, description: null }).success).toBe(true);
  });

  test("accepts multiple valid steps", () => {
    const steps = [
      { description: null, title: "Wycena" },
      { description: "Główna faza", title: "Realizacja" }
    ];
    expect(templateSchema.safeParse({ ...VALID_TEMPLATE, steps }).success).toBe(true);
  });

  test("rejects step with empty title", () => {
    const steps = [{ description: null, title: "" }];
    expect(templateSchema.safeParse({ ...VALID_TEMPLATE, steps }).success).toBe(false);
  });

  test("accepts a fully valid object", () => {
    expect(templateSchema.safeParse(VALID_TEMPLATE).success).toBe(true);
  });
});

// ─── onboardingFormDataSchema ─────────────────────────────────────────────────

describe("onboardingFormDataSchema", () => {
  const FULL_VALID = {
    branding: VALID_BRANDING,
    companyDetails: VALID_COMPANY,
    emailConfig: VALID_EMAIL,
    templateConfig: VALID_TEMPLATE
  };

  test("accepts fully valid object with all sections", () => {
    expect(onboardingFormDataSchema.safeParse(FULL_VALID).success).toBe(true);
  });

  test("accepts null branding (optional feature)", () => {
    expect(onboardingFormDataSchema.safeParse({ ...FULL_VALID, branding: null }).success).toBe(true);
  });

  test("accepts null emailConfig (optional feature)", () => {
    expect(onboardingFormDataSchema.safeParse({ ...FULL_VALID, emailConfig: null }).success).toBe(true);
  });

  test("accepts both branding and emailConfig as null (basic plan)", () => {
    expect(onboardingFormDataSchema.safeParse({ ...FULL_VALID, branding: null, emailConfig: null }).success).toBe(true);
  });

  test("rejects missing companyDetails", () => {
    const { companyDetails: _, ...rest } = FULL_VALID;
    expect(onboardingFormDataSchema.safeParse(rest).success).toBe(false);
  });

  test("rejects null companyDetails", () => {
    expect(onboardingFormDataSchema.safeParse({ ...FULL_VALID, companyDetails: null }).success).toBe(false);
  });

  test("rejects missing templateConfig", () => {
    const { templateConfig: _, ...rest } = FULL_VALID;
    expect(onboardingFormDataSchema.safeParse(rest).success).toBe(false);
  });

  test("rejects invalid companyName within companyDetails", () => {
    expect(
      onboardingFormDataSchema.safeParse({
        ...FULL_VALID,
        companyDetails: { ...VALID_COMPANY, companyName: "X" }
      }).success
    ).toBe(false);
  });
});
