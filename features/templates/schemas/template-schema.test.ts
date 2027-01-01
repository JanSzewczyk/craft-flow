import { describe, expect, test } from "vitest";

import { templateSchema, templateStepSchema } from "./template-schema";

const validStep = { description: null, title: "Projekt" };

describe("templateStepSchema", () => {
  describe("title", () => {
    test("accepts single character", () => {
      expect(templateStepSchema.safeParse({ description: null, title: "A" }).success).toBe(true);
    });

    test("accepts max 80 characters", () => {
      expect(templateStepSchema.safeParse({ description: null, title: "A".repeat(80) }).success).toBe(true);
    });

    test("rejects empty string", () => {
      const result = templateStepSchema.safeParse({ description: null, title: "" });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("Nazwa etapu nie może być pusta");
      }
    });

    test("rejects title longer than 80 characters", () => {
      const result = templateStepSchema.safeParse({ description: null, title: "A".repeat(81) });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("Nazwa etapu nie może przekraczać 80 znaków");
      }
    });
  });

  describe("description", () => {
    test("accepts null", () => {
      expect(templateStepSchema.safeParse({ description: null, title: "Projekt" }).success).toBe(true);
    });

    test("accepts string value", () => {
      expect(templateStepSchema.safeParse({ description: "Opis etapu", title: "Projekt" }).success).toBe(true);
    });
  });
});

describe("templateSchema", () => {
  describe("name", () => {
    test("accepts single character", () => {
      expect(templateSchema.safeParse({ description: null, name: "A", steps: [validStep] }).success).toBe(true);
    });

    test("accepts max 255 characters", () => {
      expect(templateSchema.safeParse({ description: null, name: "A".repeat(255), steps: [validStep] }).success).toBe(
        true
      );
    });

    test("rejects empty string", () => {
      const result = templateSchema.safeParse({ description: null, name: "", steps: [validStep] });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("Nazwa szablonu nie może być pusta");
      }
    });

    test("rejects name longer than 255 characters", () => {
      const result = templateSchema.safeParse({ description: null, name: "A".repeat(256), steps: [validStep] });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("Nazwa szablonu nie może przekraczać 255 znaków");
      }
    });
  });

  describe("description", () => {
    test("accepts null", () => {
      expect(templateSchema.safeParse({ description: null, name: "Szablon", steps: [validStep] }).success).toBe(true);
    });

    test("accepts string value", () => {
      expect(
        templateSchema.safeParse({ description: "Opis szablonu", name: "Szablon", steps: [validStep] }).success
      ).toBe(true);
    });
  });

  describe("steps", () => {
    test("accepts single step", () => {
      expect(templateSchema.safeParse({ description: null, name: "Szablon", steps: [validStep] }).success).toBe(true);
    });

    test("accepts multiple steps", () => {
      expect(
        templateSchema.safeParse({ description: null, name: "Szablon", steps: [validStep, validStep, validStep] })
          .success
      ).toBe(true);
    });

    test("rejects empty steps array", () => {
      const result = templateSchema.safeParse({ description: null, name: "Szablon", steps: [] });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("Szablon musi zawierać co najmniej jeden etap");
      }
    });

    test("validates each step in the array", () => {
      const result = templateSchema.safeParse({
        description: null,
        name: "Szablon",
        steps: [{ description: null, title: "" }]
      });
      expect(result.success).toBe(false);
    });
  });
});
