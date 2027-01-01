import { expect } from "storybook/test";
import preview from "~/.storybook/preview";
import { PrivacyAdminCard } from "./privacy-admin-card";

const meta = preview.meta({
  args: {
    address: "ul. Przykładowa 1, 00-001 Warszawa",
    companyName: "Craft Flow Sp. z o.o.",
    email: "privacy@craftflow.pl",
    nip: "123-456-78-90"
  },
  component: PrivacyAdminCard,
  parameters: {
    layout: "padded"
  },
  title: "Marketing/Legal/Privacy Admin Card"
});

export const PrivacyAdminCardStory = meta.story({ name: "Privacy Admin Card" });

PrivacyAdminCardStory.test("Renders all expected content", async ({ canvas, step }) => {
  await step("Renders company name as heading", async () => {
    const heading = canvas.getByRole("heading", { level: 3 });
    await expect(heading).toBeVisible();
    await expect(heading).toHaveTextContent("Craft Flow Sp. z o.o.");
  });

  await step("Renders address, NIP, and email link", async () => {
    await expect(canvas.getByText("ul. Przykładowa 1, 00-001 Warszawa")).toBeVisible();
    await expect(canvas.getByText("NIP: 123-456-78-90")).toBeVisible();

    const link = canvas.getByRole("link");
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", "mailto:privacy@craftflow.pl");
    await expect(link).toHaveTextContent("privacy@craftflow.pl");
  });
});
