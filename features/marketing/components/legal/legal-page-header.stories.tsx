import { expect } from "storybook/test";
import preview from "~/.storybook/preview";
import { LegalPageHeader } from "./legal-page-header";

const meta = preview.meta({
  args: {
    lastUpdated: "Ostatnia aktualizacja: marzec 2026",
    title: "Regulamin usługi CraftFlow"
  },
  component: LegalPageHeader,
  parameters: {
    layout: "padded"
  },
  title: "Marketing/Legal/Legal Page Header"
});

export const Default = meta.story({ name: "Default" });
Default.test("renders h1 and date badge without download button", async ({ canvas, step }) => {
  await step("Verify h1 renders with title", async () => {
    const heading = canvas.getByRole("heading", { level: 1 });
    await expect(heading).toBeInTheDocument();
    await expect(heading).toHaveTextContent("Regulamin usługi CraftFlow");
  });

  await step("Verify date badge is visible", async () => {
    const badge = canvas.getByText(/marzec 2026/i);
    await expect(badge).toBeVisible();
  });

  await step("Verify download button is absent when downloadHref not provided", async () => {
    const downloadLink = canvas.queryByRole("link", { name: /PDF/i });
    await expect(downloadLink).not.toBeInTheDocument();
  });
});

export const WithDownload = meta.story({
  args: {
    downloadHref: "/regulamin.pdf"
  },
  name: "With Download"
});
WithDownload.test("renders download button when downloadHref is provided", async ({ canvas, step }) => {
  await step("Verify download link is present", async () => {
    const downloadText = canvas.getByText(/Pobierz PDF/i);
    await expect(downloadText).toBeInTheDocument();
    const downloadLink = downloadText.closest("a");
    await expect(downloadLink).toHaveAttribute("href", "/regulamin.pdf");
  });
});
