import { expect, fn } from "storybook/test";
import preview from "~/.storybook/preview";
import { ContactSection } from "./contact-section";

const meta = preview.meta({
  component: ContactSection,
  parameters: {
    layout: "padded"
  },
  title: "Contact/Contact Section"
});

export const Section = meta.story({
  args: {
    onSubmitAction: fn(async () => ({ data: null, success: true as const }))
  }
});

Section.test("Renders layout structure with heading, contact info, and form card", async ({ canvas, step }) => {
  await step("Renders the main section heading", async () => {
    const heading = canvas.getByText("Porozmawiajmy o Twoim warsztacie.");
    await expect(heading).toBeVisible();
  });

  await step("Renders the contact info heading and email address", async () => {
    const contactHeading = canvas.getByText("Informacje kontaktowe");
    await expect(contactHeading).toBeVisible();

    const email = canvas.getByText("kontakt@craftflow.pl");
    await expect(email).toBeVisible();
  });

  await step("Renders the support hours info", async () => {
    const supportHours = canvas.getByText("Pon–Pt, 9:00–17:00");
    await expect(supportHours).toBeVisible();
  });

  await step("Renders the contact form inside a card", async () => {
    const submitButton = canvas.getByRole("button", { name: /wyślij wiadomość/i });
    await expect(submitButton).toBeVisible();
  });

  await step("Renders the form fields", async () => {
    await expect(canvas.getByLabelText("Imię i nazwisko")).toBeVisible();
    await expect(canvas.getByLabelText("Adres e-mail")).toBeVisible();
    await expect(canvas.getByText("Temat")).toBeVisible();
    await expect(canvas.getByLabelText("Wiadomość")).toBeVisible();
  });
});
