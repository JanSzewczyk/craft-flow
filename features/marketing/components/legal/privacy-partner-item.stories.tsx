import { expect } from "storybook/test";
import preview from "~/.storybook/preview";
import { PrivacyPartnerItem } from "./privacy-partner-item";

const meta = preview.meta({
  args: {
    category: "Autentykacja",
    name: "Clerk"
  },
  component: PrivacyPartnerItem,
  parameters: {
    layout: "padded"
  },
  title: "Marketing/Legal/Privacy Partner Item"
});

export const PrivacyPartnerItemStory = meta.story({ name: "Privacy Partner Item" });

PrivacyPartnerItemStory.test("Renders partner name and category", async ({ canvas, step }) => {
  await step("Renders partner name and category label", async () => {
    await expect(canvas.getByText("Clerk")).toBeVisible();
    await expect(canvas.getByText("Autentykacja")).toBeVisible();
  });
});
