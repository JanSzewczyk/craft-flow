import { expect } from "storybook/test";
import preview from "~/.storybook/preview";
import { ContractorsEmptyState } from "./contractors-empty-state";

const meta = preview.meta({
  component: ContractorsEmptyState,
  parameters: {
    layout: "padded"
  },
  title: "Features/CRM/Portal/Contractors Empty State"
});

export const ContractorsEmptyStateStory = meta.story({ name: "Contractors Empty State" });

ContractorsEmptyStateStory.test("Renders title and description", async ({ canvas }) => {
  await expect(canvas.getByText("Brak wykonawców")).toBeVisible();
  await expect(
    canvas.getByText(
      "Nie masz jeszcze żadnych wykonawców. Projekty mogą być inicjowane wyłącznie przez wykonawców — skontaktuj się bezpośrednio ze swoim fachowcem."
    )
  ).toBeVisible();
});
