import { expect, fn } from "storybook/test";
import preview from "~/.storybook/preview";
import { GoogleButton } from "./google-button";

const meta = preview.meta({
  args: {
    children: "Kontynuuj z Google",
    onClick: fn()
  },
  component: GoogleButton,
  parameters: {
    layout: "centered"
  },
  title: "Auth/Google Button"
});

export const GoogleButtonStory = meta.story({ name: "Google Button" });

GoogleButtonStory.test("Renders button with children text", async ({ canvas }) => {
  const button = canvas.getByRole("button", { name: /kontynuuj z google/i });
  await expect(button).toBeVisible();
  await expect(button).toHaveTextContent(/kontynuuj z google/i);
});

GoogleButtonStory.test("Button is disabled", async ({ canvas }) => {
  const button = canvas.getByRole("button", { name: /kontynuuj z google/i });
  await expect(button).toBeDisabled();
});

GoogleButtonStory.test("Renders Google SVG icon inside button", async ({ canvasElement }) => {
  const button = canvasElement.querySelector("button");
  const svg = button?.querySelector("svg");
  await expect(svg).toBeInTheDocument();
});
