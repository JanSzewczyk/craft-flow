import { expect } from "storybook/test";
import preview from "~/.storybook/preview";
import { PhoneMockup } from "./phone-mockup";

const meta = preview.meta({
  component: PhoneMockup,
  parameters: {
    layout: "centered"
  },
  title: "Features/Onboarding/Phone Mockup"
});

export const Default = meta.story({
  args: {
    children: (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6">
        <p className="text-foreground text-sm font-semibold">Craft Flow</p>
        <p className="text-muted-foreground text-center text-xs">Witaj w aplikacji dla profesjonalistów</p>
      </div>
    )
  },
  name: "Default"
});

Default.test("Renders children content inside the screen", async ({ canvas }) => {
  const heading = canvas.getByText("Craft Flow");
  await expect(heading).toBeVisible();

  const subtitle = canvas.getByText("Witaj w aplikacji dla profesjonalistów");
  await expect(subtitle).toBeVisible();
});

export const Empty = meta.story({
  args: {
    children: <span data-testid="empty-screen" />
  },
  name: "Empty"
});

Empty.test("Renders empty screen without content", async ({ canvas }) => {
  const emptyScreen = canvas.getByTestId("empty-screen");
  await expect(emptyScreen).toBeInTheDocument();
  await expect(emptyScreen).toBeEmptyDOMElement();
});

export const WithCustomClassName = meta.story({
  args: {
    children: <p className="p-4 text-xs">Custom border color</p>,
    className: "border-blue-500"
  },
  name: "With Custom Class Name"
});

WithCustomClassName.test("Renders children when custom className is applied", async ({ canvas }) => {
  const text = canvas.getByText("Custom border color");
  await expect(text).toBeVisible();
});
