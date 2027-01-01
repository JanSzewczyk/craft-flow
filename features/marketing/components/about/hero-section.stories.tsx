import { expect } from "storybook/test";
import preview from "~/.storybook/preview";
import { AboutHeroSection } from "./hero-section";

const meta = preview.meta({
  component: AboutHeroSection,
  parameters: {
    layout: "fullscreen"
  },
  tags: ["autodocs"],
  title: "Marketing/About/Hero Section"
});

export const AboutHeroSectionStory = meta.story({ name: "About Hero Section" });

AboutHeroSectionStory.test("Renders all expected content", async ({ canvas }) => {
  await expect(canvas.getByRole("heading", { name: /dlaczego stworzyliśmy craftflow/i })).toBeVisible();

  await expect(canvas.getByText(/przywracamy rzemieślnikom czas na rzemiosło/i)).toBeVisible();

  await expect(canvas.getByText(/the trust builder/i)).toBeVisible();
});
