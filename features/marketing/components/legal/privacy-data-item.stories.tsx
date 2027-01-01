import { DatabaseIcon } from "lucide-react";

import { expect } from "storybook/test";
import preview from "~/.storybook/preview";
import { PrivacyDataItem } from "./privacy-data-item";

const meta = preview.meta({
  args: {
    description: "Imię, nazwisko, adres e-mail oraz numer telefonu podane przy rejestracji.",
    icon: <DatabaseIcon className="size-5" />,
    title: "Dane identyfikacyjne"
  },
  component: PrivacyDataItem,
  decorators: [
    (Story) => (
      <ul>
        <Story />
      </ul>
    )
  ],
  parameters: {
    layout: "padded"
  },
  title: "Marketing/Legal/Privacy Data Item"
});

export const PrivacyDataItemStory = meta.story({ name: "Privacy Data Item" });

PrivacyDataItemStory.test("Renders all expected content", async ({ canvas, step }) => {
  await step("Renders title and description", async () => {
    await expect(canvas.getByText("Dane identyfikacyjne")).toBeVisible();
    await expect(
      canvas.getByText("Imię, nazwisko, adres e-mail oraz numer telefonu podane przy rejestracji.")
    ).toBeVisible();
  });

  await step("Renders as a list item element", async () => {
    const listItem = canvas.getByRole("listitem");
    await expect(listItem).toBeInTheDocument();
  });
});
