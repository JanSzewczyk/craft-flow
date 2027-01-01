import { EyeIcon } from "lucide-react";

import { expect } from "storybook/test";
import preview from "~/.storybook/preview";
import { PrivacyRightItem } from "./privacy-right-item";

const meta = preview.meta({
  args: {
    description:
      "Masz prawo uzyskać informację, czy przetwarzamy Twoje dane osobowe, a jeśli tak – uzyskać do nich dostęp.",
    icon: <EyeIcon className="size-4" />,
    title: "Prawo dostępu"
  },
  component: PrivacyRightItem,
  parameters: {
    layout: "padded"
  },
  title: "Marketing/Legal/Privacy Right Item"
});

export const PrivacyRightItemStory = meta.story({ name: "Privacy Right Item" });

PrivacyRightItemStory.test("Renders all expected content", async ({ canvas, step }) => {
  await step("Renders title and description", async () => {
    await expect(canvas.getByText("Prawo dostępu")).toBeVisible();
    await expect(
      canvas.getByText(
        "Masz prawo uzyskać informację, czy przetwarzamy Twoje dane osobowe, a jeśli tak – uzyskać do nich dostęp."
      )
    ).toBeVisible();
  });

  await step("Renders icon wrapper element", async () => {
    const title = canvas.getByText("Prawo dostępu");
    const titleContainer = title.closest("div");
    await expect(titleContainer).toBeInTheDocument();
    const icon = titleContainer?.querySelector("span[aria-hidden]");
    await expect(icon).toBeInTheDocument();
  });
});
