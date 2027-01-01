import type { TemplateStepFormData } from "~/features/templates/schemas/template-schema";

export const DEFAULT_TEMPLATE_NAME = "Mój szablon";

export const DEFAULT_TEMPLATE_STEPS: Array<TemplateStepFormData> = [
  { description: null, title: "Wycena" },
  { description: null, title: "Pomiary" },
  { description: null, title: "Zamówienie materiałów" },
  { description: null, title: "Realizacja" },
  { description: null, title: "Odbiór" }
];
