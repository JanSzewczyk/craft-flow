import { describe, expect, test } from "vitest";

import { clientSchema } from "./client-schema";

describe("clientSchema", () => {
  describe("name", () => {
    test("accepts 2 characters", () => {
      expect(clientSchema.safeParse({ email: "test@example.com", name: "AB", phone: null }).success).toBe(true);
    });

    test("accepts max 255 characters", () => {
      expect(clientSchema.safeParse({ email: "test@example.com", name: "A".repeat(255), phone: null }).success).toBe(
        true
      );
    });

    test("rejects empty string", () => {
      const result = clientSchema.safeParse({ email: "test@example.com", name: "", phone: null });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("Imię i nazwisko musi mieć co najmniej 2 znaki");
      }
    });

    test("rejects single character", () => {
      const result = clientSchema.safeParse({ email: "test@example.com", name: "A", phone: null });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("Imię i nazwisko musi mieć co najmniej 2 znaki");
      }
    });

    test("rejects name longer than 255 characters", () => {
      const result = clientSchema.safeParse({ email: "test@example.com", name: "A".repeat(256), phone: null });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("Imię i nazwisko nie może przekraczać 255 znaków");
      }
    });
  });

  describe("email", () => {
    test("accepts valid email", () => {
      expect(clientSchema.safeParse({ email: "jan@example.com", name: "Jan Kowalski", phone: null }).success).toBe(
        true
      );
    });

    test("rejects invalid email format", () => {
      const result = clientSchema.safeParse({ email: "not-an-email", name: "Jan Kowalski", phone: null });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("Niepoprawny format adresu e-mail");
      }
    });

    test("rejects email longer than 255 characters", () => {
      const localPart = "a".repeat(244);
      const result = clientSchema.safeParse({ email: `${localPart}@example.com`, name: "Jan Kowalski", phone: null });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("Adres e-mail nie może przekraczać 255 znaków");
      }
    });
  });

  describe("phone", () => {
    test("accepts null", () => {
      expect(clientSchema.safeParse({ email: "jan@example.com", name: "Jan Kowalski", phone: null }).success).toBe(
        true
      );
    });

    test("accepts valid phone string", () => {
      expect(
        clientSchema.safeParse({ email: "jan@example.com", name: "Jan Kowalski", phone: "+48 123 456 789" }).success
      ).toBe(true);
    });

    test("rejects phone longer than 50 characters", () => {
      const result = clientSchema.safeParse({
        email: "jan@example.com",
        name: "Jan Kowalski",
        phone: "1".repeat(51)
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe("Numer telefonu nie może przekraczać 50 znaków");
      }
    });
  });
});
