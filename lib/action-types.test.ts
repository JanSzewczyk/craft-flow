import { isActionFailed, isActionSuccess } from "./action-types";

describe("isActionSuccess", () => {
  test("returns true for successful result", () => {
    const result = { data: { id: "1" }, success: true as const };
    expect(isActionSuccess(result)).toBe(true);
  });

  test("returns true for successful result with message", () => {
    const result = { data: "value", message: "Sukces", success: true as const };
    expect(isActionSuccess(result)).toBe(true);
  });

  test("returns true for successful result with undefined data", () => {
    const result = { data: undefined, success: true as const };
    expect(isActionSuccess(result)).toBe(true);
  });

  test("returns false for failed result", () => {
    const result = { error: "Błąd", success: false as const };
    expect(isActionSuccess(result)).toBe(false);
  });

  test("returns false for failed result with fieldErrors", () => {
    const result = { error: "Błąd", fieldErrors: { name: ["Wymagane"] }, success: false as const };
    expect(isActionSuccess(result)).toBe(false);
  });
});

describe("isActionFailed", () => {
  test("returns true for failed result", () => {
    const result = { error: "Coś poszło nie tak", success: false as const };
    expect(isActionFailed(result)).toBe(true);
  });

  test("returns true for failed result with fieldErrors", () => {
    const result = { error: "Błąd walidacji", fieldErrors: { email: ["Niepoprawny format"] }, success: false as const };
    expect(isActionFailed(result)).toBe(true);
  });

  test("returns false for successful result", () => {
    const result = { data: null, success: true as const };
    expect(isActionFailed(result)).toBe(false);
  });

  test("returns false for successful result with data", () => {
    const result = { data: { id: "abc" }, message: "Zapisano", success: true as const };
    expect(isActionFailed(result)).toBe(false);
  });
});

describe("isActionSuccess and isActionFailed are complementary", () => {
  test("success result: isActionSuccess true, isActionFailed false", () => {
    const result = { data: 42, success: true as const };
    expect(isActionSuccess(result)).toBe(true);
    expect(isActionFailed(result)).toBe(false);
  });

  test("failed result: isActionFailed true, isActionSuccess false", () => {
    const result = { error: "Błąd", success: false as const };
    expect(isActionFailed(result)).toBe(true);
    expect(isActionSuccess(result)).toBe(false);
  });
});
