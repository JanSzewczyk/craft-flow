import { expect } from "storybook/test";
import preview from "~/.storybook/preview";
import { BrandLogo, CraftFlowLogo } from "./brand-logo";

const meta = preview.meta({
  parameters: {
    layout: "centered"
  },
  title: "Components/UI/Brand Logo"
});

export const BrandLogoStory = meta.story({
  name: "Brand Logo",
  render: () => <BrandLogo />
});

BrandLogoStory.test("Renders CraftFlow text", async ({ canvas }) => {
  const text = canvas.getByText("CraftFlow");
  await expect(text).toBeVisible();
});

BrandLogoStory.test("Renders SVG icon", async ({ canvasElement }) => {
  const svg = canvasElement.querySelector("svg");
  await expect(svg).toBeInTheDocument();
});

export const CraftFlowLogoStory = meta.story({
  name: "CraftFlow Logo",
  render: () => <CraftFlowLogo />
});

CraftFlowLogoStory.test("Renders SVG icon", async ({ canvasElement }) => {
  const svg = canvasElement.querySelector("svg");
  await expect(svg).toBeInTheDocument();
});

CraftFlowLogoStory.test("Does not render CraftFlow text", async ({ canvas }) => {
  const text = canvas.queryByText("CraftFlow");
  await expect(text).not.toBeInTheDocument();
});
