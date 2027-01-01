"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@szum-tech/design-system";
import * as React from "react";
import { useForm } from "react-hook-form";
import { expect, waitFor, within } from "storybook/test";
import preview from "~/.storybook/preview";
import { type TemplateFormData, templateSchema } from "~/features/templates/schemas/template-schema";
import { TemplateFormFields } from "./template-form-fields";

/**
 * Wrapper that provides the required React Hook Form context.
 * Renders TemplateFormFields inside a <form> with a submit button for validation testing.
 */
function FormWrapper({
  defaultValues,
  showProTip,
  onSubmit
}: {
  defaultValues?: Partial<TemplateFormData>;
  showProTip?: boolean;
  onSubmit?: (data: TemplateFormData) => void;
}) {
  const form = useForm<TemplateFormData>({
    defaultValues: {
      description: null,
      name: "",
      steps: [{ description: null, title: "" }],
      ...defaultValues
    },
    resolver: zodResolver(templateSchema)
  });

  return (
    <form noValidate onSubmit={form.handleSubmit((data) => onSubmit?.(data))}>
      <TemplateFormFields form={form} showProTip={showProTip} />
      <Button className="mt-4" type="submit">
        Zapisz
      </Button>
    </form>
  );
}

const meta = preview.meta({
  component: TemplateFormFields,
  parameters: {
    layout: "padded"
  },
  title: "Features/Templates/Forms/Template Form Fields"
});

export const Empty = meta.story({
  render: () => <FormWrapper />
});

Empty.test("Renders name input", async ({ canvas }) => {
  await expect(canvas.getByLabelText("Nazwa szablonu")).toBeVisible();
});

Empty.test("Renders description textarea", async ({ canvas }) => {
  const textarea = canvas.getByPlaceholderText(/krótki opis szablonu/i);
  await expect(textarea).toBeVisible();
});

Empty.test("Renders 'Etapy procesu' section", async ({ canvas }) => {
  await expect(canvas.getByText("Etapy procesu")).toBeVisible();
});

Empty.test("Renders 'Dodaj kolejny etap' button", async ({ canvas }) => {
  await expect(canvas.getByRole("button", { name: /dodaj kolejny etap/i })).toBeVisible();
});

Empty.test("Shows validation error for empty name on submit", async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("button", { name: /zapisz/i }));
  await waitFor(async () => {
    await expect(canvas.getByText(/nazwa szablonu nie może być pusta/i)).toBeVisible();
  });
});

export const WithProTip = meta.story({
  render: () => <FormWrapper showProTip />
});

WithProTip.test("Renders Pro Tip section when showProTip is true", async ({ canvas }) => {
  await expect(canvas.getByText("Pro Tip")).toBeVisible();
});

export const WithSteps = meta.story({
  render: () => (
    <FormWrapper
      defaultValues={{
        name: "Szablon testowy",
        steps: [
          { description: "Faza projektowania", title: "Projekt" },
          { description: null, title: "Produkcja" }
        ]
      }}
    />
  )
});

WithSteps.test("Renders all steps from defaultValues", async ({ canvas }) => {
  await expect(canvas.getByText("Projekt")).toBeVisible();
  await expect(canvas.getByText("Produkcja")).toBeVisible();
});

WithSteps.test("Renders step count label", async ({ canvas }) => {
  await expect(canvas.getByText("2 etapy")).toBeVisible();
});

export const AddStep = meta.story({
  render: () => (
    <FormWrapper
      defaultValues={{
        name: "Szablon",
        steps: [{ description: null, title: "Wycena" }]
      }}
    />
  )
});

AddStep.test("Opens add step dialog when 'Dodaj kolejny etap' is clicked", async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("button", { name: /dodaj kolejny etap/i }));
  await waitFor(async () => {
    await expect(within(document.body).getByText("Dodaj nowy etap")).toBeVisible();
  });
});

AddStep.test("New step appears in list after filling dialog and submitting", async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("button", { name: /dodaj kolejny etap/i }));

  const body = within(document.body);
  await waitFor(async () => {
    await expect(body.getByLabelText("Nazwa etapu")).toBeVisible();
  });

  await userEvent.type(body.getByLabelText("Nazwa etapu"), "Nowy etap");
  await userEvent.click(body.getByRole("button", { name: /dodaj/i }));

  await waitFor(async () => {
    await expect(canvas.getByText("Nowy etap")).toBeVisible();
  });
});
