import { expect } from "storybook/test";
import preview from "~/.storybook/preview";
import { ProjectProgressBar } from "./project-progress-bar";

const meta = preview.meta({
  component: ProjectProgressBar,
  decorators: [
    (Story) => (
      <div className="w-64">
        <Story />
      </div>
    )
  ],
  parameters: { layout: "centered" },
  title: "Features/Projects/Project Progress Bar"
});

export const NoSteps = meta.story({
  args: { completedSteps: 0, totalSteps: 0 }
});

NoSteps.test("Shows Brak kroków text when no steps", async ({ canvas }) => {
  await expect(canvas.getByText("Brak kroków")).toBeVisible();
});

export const InProgress = meta.story({
  args: { completedSteps: 3, totalSteps: 10 }
});

InProgress.test("Shows step count text", async ({ canvas }) => {
  await expect(canvas.getByText("3/10")).toBeVisible();
});

export const HalfDone = meta.story({
  args: { completedSteps: 5, totalSteps: 10 }
});

HalfDone.test("Shows half-done step count text", async ({ canvas }) => {
  await expect(canvas.getByText("5/10")).toBeVisible();
});

export const Complete = meta.story({
  args: { completedSteps: 10, totalSteps: 10 }
});

Complete.test("Shows completed step count text", async ({ canvas }) => {
  await expect(canvas.getByText("10/10")).toBeVisible();
});
