const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  createTemplate: vi.fn(),
  deleteTemplate: vi.fn(),
  duplicateTemplate: vi.fn(),
  revalidatePath: vi.fn(),
  updateTemplate: vi.fn()
}));

vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.auth }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("~/features/templates/server/services/templates.service", () => ({
  createTemplate: mocks.createTemplate,
  deleteTemplate: mocks.deleteTemplate,
  duplicateTemplate: mocks.duplicateTemplate,
  updateTemplate: mocks.updateTemplate
}));

import { templateFormBuilder } from "~/features/templates/test/builders";
import { SupabaseServiceError } from "~/lib/supabase/errors";

import { createTemplateAction } from "./create-template.action";
import { deleteTemplateAction } from "./delete-template.action";
import { duplicateTemplateAction } from "./duplicate-template.action";
import { updateTemplateAction } from "./update-template.action";

const AUTHENTICATED = { isAuthenticated: true, userId: "user-1" };
const UNAUTHENTICATED = { isAuthenticated: false, userId: null };

const templateData = templateFormBuilder.one();
const mockTemplate = {
  contractorId: "user-1",
  createdAt: new Date(),
  description: templateData.description ?? null,
  id: "tpl-1",
  name: templateData.name,
  updatedAt: new Date()
};

beforeEach(() => {
  vi.resetAllMocks();
  mocks.auth.mockResolvedValue(AUTHENTICATED);
});

// ─── createTemplateAction ────────────────────────────────────────────────────

describe("createTemplateAction", () => {
  test("returns error when unauthenticated", async () => {
    mocks.auth.mockResolvedValue(UNAUTHENTICATED);
    const result = await createTemplateAction(templateData);
    expect(result).toEqual({ error: "Nie jesteś zalogowany", success: false });
    expect(mocks.createTemplate).not.toHaveBeenCalled();
  });

  test("returns error when service fails with limit_exceeded", async () => {
    mocks.createTemplate.mockResolvedValue([SupabaseServiceError.limitExceeded(5), null]);
    const result = await createTemplateAction(templateData);
    expect(result).toEqual({
      error: "Osiągnięto limit 5 szablonów. Zwiększ plan, aby dodać więcej.",
      success: false
    });
  });

  test("returns error when service fails with unknown error", async () => {
    mocks.createTemplate.mockResolvedValue([SupabaseServiceError.unknown(), null]);
    const result = await createTemplateAction(templateData);
    expect(result).toEqual({ error: "Wystąpił błąd serwera. Spróbuj ponownie.", success: false });
  });

  test("revalidates path and returns success on success", async () => {
    mocks.createTemplate.mockResolvedValue([null, mockTemplate]);
    const result = await createTemplateAction(templateData);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/app/templates");
    expect(result).toEqual({ data: mockTemplate, message: "Szablon został utworzony", success: true });
  });

  test("calls service with correct userId and data", async () => {
    mocks.createTemplate.mockResolvedValue([null, mockTemplate]);
    await createTemplateAction(templateData);
    expect(mocks.createTemplate).toHaveBeenCalledWith({ contractorId: "user-1", formData: templateData });
  });
});

// ─── updateTemplateAction ────────────────────────────────────────────────────

describe("updateTemplateAction", () => {
  test("returns error when unauthenticated", async () => {
    mocks.auth.mockResolvedValue(UNAUTHENTICATED);
    const result = await updateTemplateAction("tpl-1", templateData);
    expect(result).toEqual({ error: "Nie jesteś zalogowany", success: false });
  });

  test("returns error when template not found", async () => {
    mocks.updateTemplate.mockResolvedValue([SupabaseServiceError.notFound("Template"), null]);
    const result = await updateTemplateAction("tpl-1", templateData);
    expect(result).toEqual({ error: "Szablon nie istnieje", success: false });
  });

  test("returns error when permission denied", async () => {
    mocks.updateTemplate.mockResolvedValue([SupabaseServiceError.unauthorized(), null]);
    const result = await updateTemplateAction("tpl-1", templateData);
    expect(result).toEqual({ error: "Brak uprawnień", success: false });
  });

  test("revalidates path and returns success on success", async () => {
    mocks.updateTemplate.mockResolvedValue([null, mockTemplate]);
    const result = await updateTemplateAction("tpl-1", templateData);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/app/templates");
    expect(result).toEqual({ data: mockTemplate, message: "Szablon został zapisany", success: true });
  });
});

// ─── deleteTemplateAction ────────────────────────────────────────────────────

describe("deleteTemplateAction", () => {
  test("returns error when unauthenticated", async () => {
    mocks.auth.mockResolvedValue(UNAUTHENTICATED);
    const result = await deleteTemplateAction("tpl-1");
    expect(result).toEqual({ error: "Nie jesteś zalogowany", success: false });
  });

  test("returns error when permission denied", async () => {
    mocks.deleteTemplate.mockResolvedValue([SupabaseServiceError.unauthorized(), null]);
    const result = await deleteTemplateAction("tpl-1");
    expect(result).toEqual({ error: "Brak uprawnień", success: false });
  });

  test("revalidates path and returns success on success", async () => {
    mocks.deleteTemplate.mockResolvedValue([null, { id: "tpl-1" }]);
    const result = await deleteTemplateAction("tpl-1");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/app/templates");
    expect(result).toEqual({ data: { id: "tpl-1" }, message: "Szablon został usunięty", success: true });
  });
});

// ─── duplicateTemplateAction ─────────────────────────────────────────────────

describe("duplicateTemplateAction", () => {
  test("returns error when unauthenticated", async () => {
    mocks.auth.mockResolvedValue(UNAUTHENTICATED);
    const result = await duplicateTemplateAction("tpl-1");
    expect(result).toEqual({ error: "Nie jesteś zalogowany", success: false });
  });

  test("returns error when limit exceeded", async () => {
    mocks.duplicateTemplate.mockResolvedValue([SupabaseServiceError.limitExceeded(3), null]);
    const result = await duplicateTemplateAction("tpl-1");
    expect(result).toEqual({
      error: "Osiągnięto limit 3 szablonów. Zwiększ plan, aby dodać więcej.",
      success: false
    });
  });

  test("revalidates path and returns success with template name", async () => {
    mocks.duplicateTemplate.mockResolvedValue([null, mockTemplate]);
    const result = await duplicateTemplateAction("tpl-1");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/app/templates");
    expect(result).toEqual({
      data: mockTemplate,
      message: `Szablon "${mockTemplate.name}" został utworzony`,
      success: true
    });
  });
});
