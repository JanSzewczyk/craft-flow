import "@testing-library/jest-dom/vitest";

vi.mock("server-only", () => ({}));

// headers() throws outside a request; lib/request-context.test.ts unmocks this
vi.mock("~/lib/request-context", () => ({
  withRequestContext: async (callback: () => unknown) => await callback()
}));

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return { ...actual, cache: (fn: unknown) => fn };
});
