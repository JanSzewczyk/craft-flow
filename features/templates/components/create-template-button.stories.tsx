import { expect } from "storybook/test";
import preview from "~/.storybook/preview";
import { CreateTemplateButton } from "./create-template-button";

const meta = preview.meta({
  component: CreateTemplateButton,
  parameters: {
    layout: "centered",
    nextjs: { appDirectory: true }
  },
  title: "Features/Templates/Create Template Button"
});

export const BelowLimit = meta.story({
  args: {
    limits: { max: 5, used: 2 }
  }
});

BelowLimit.test("Renders an active link button below the limit", async ({ canvas }) => {
  const link = canvas.getByRole("link", { name: /utwórz nowy szablon/i });
  await expect(link).toBeVisible();
});

export const NoLimit = meta.story({
  args: {
    limits: { max: null, used: 10 }
  }
});

NoLimit.test("Renders active button when plan has no template limit", async ({ canvas }) => {
  const link = canvas.getByRole("link", { name: /utwórz nowy szablon/i });
  await expect(link).toBeVisible();
});

export const AtLimit = meta.story({
  args: {
    limits: { max: 5, used: 5 }
  }
});

AtLimit.test("Renders a disabled button at the limit", async ({ canvas }) => {
  const button = canvas.getByRole("button", { name: /utwórz nowy szablon/i });
  await expect(button).toBeDisabled();
});
