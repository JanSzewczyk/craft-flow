import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@szum-tech/design-system";
import * as React from "react";
import { useForm } from "react-hook-form";
import { expect, waitFor } from "storybook/test";
import preview from "~/.storybook/preview";
import {
  type CompanyDetailsFormData,
  companyDetailsSchema
} from "~/features/contractor/schemas/company-details-schema";

import { AddressFormFields } from "./address-form-fields";

/*
 * Test plan:
 * 1. Empty — no default address values
 *    - Renders all address field labels
 *    - All inputs are empty
 *    - Can type into fields
 * 2. Prefilled — pre-filled address values
 *    - Each field shows its pre-filled value
 */

function FormWrapper({ defaultAddress }: { defaultAddress?: CompanyDetailsFormData["address"] }) {
  const form = useForm<CompanyDetailsFormData>({
    defaultValues: {
      address: defaultAddress ?? null,
      companyName: "",
      email: "",
      industry: "",
      nip: null,
      phone: null,
      regon: null
    },
    resolver: zodResolver(companyDetailsSchema)
  });

  return (
    <form noValidate>
      <AddressFormFields form={form} />
      <Button className="mt-4" type="submit">
        Zapisz
      </Button>
    </form>
  );
}

const meta = preview.meta({
  component: AddressFormFields,
  parameters: {
    layout: "padded"
  },
  title: "Features/Shared/Address Form Fields"
});

export const Empty = meta.story({
  render: () => <FormWrapper />
});

Empty.test("Renders all expected content", async ({ canvas, step }) => {
  await step("Street field is visible", async () => {
    await expect(canvas.getByLabelText("Ulica i numer", { exact: false })).toBeVisible();
  });

  await step("Postal code field is visible", async () => {
    await expect(canvas.getByLabelText("Kod pocztowy", { exact: false })).toBeVisible();
  });

  await step("City field is visible", async () => {
    await expect(canvas.getByLabelText("Miasto", { exact: false })).toBeVisible();
  });

  await step("Country field is visible", async () => {
    await expect(canvas.getByLabelText("Kraj")).toBeVisible();
  });

  await step("Additional info field is visible", async () => {
    await expect(canvas.getByLabelText("Informacje dodatkowe", { exact: false })).toBeVisible();
  });
});

Empty.test("All inputs are empty by default", async ({ canvas }) => {
  await expect(canvas.getByLabelText("Ulica i numer", { exact: false })).toHaveValue("");
  await expect(canvas.getByLabelText("Kod pocztowy", { exact: false })).toHaveValue("");
  await expect(canvas.getByLabelText("Miasto", { exact: false })).toHaveValue("");
  await expect(canvas.getByLabelText("Kraj")).toHaveValue("");
});

Empty.test("Can type into address fields", async ({ canvas, userEvent }) => {
  const streetInput = canvas.getByLabelText("Ulica i numer", { exact: false });
  await userEvent.type(streetInput, "ul. Testowa 1");

  await waitFor(async () => {
    await expect(streetInput).toHaveValue("ul. Testowa 1");
  });

  const cityInput = canvas.getByLabelText("Miasto", { exact: false });
  await userEvent.type(cityInput, "Warszawa");

  await waitFor(async () => {
    await expect(cityInput).toHaveValue("Warszawa");
  });
});

const prefilledAddress: CompanyDetailsFormData["address"] = {
  additionalInfo: null,
  city: "Warszawa",
  country: "Polska",
  postalCode: "00-001",
  street: "ul. Główna 12"
};

export const Prefilled = meta.story({
  render: () => <FormWrapper defaultAddress={prefilledAddress} />
});

Prefilled.test("Displays pre-filled address values", async ({ canvas, step }) => {
  await step("Street is pre-filled", async () => {
    await expect(canvas.getByLabelText("Ulica i numer", { exact: false })).toHaveValue("ul. Główna 12");
  });

  await step("Postal code is pre-filled", async () => {
    await expect(canvas.getByLabelText("Kod pocztowy", { exact: false })).toHaveValue("00-001");
  });

  await step("City is pre-filled", async () => {
    await expect(canvas.getByLabelText("Miasto", { exact: false })).toHaveValue("Warszawa");
  });

  await step("Country is pre-filled", async () => {
    await expect(canvas.getByLabelText("Kraj")).toHaveValue("Polska");
  });
});

Prefilled.test("Can modify pre-filled street value", async ({ canvas, userEvent }) => {
  const streetInput = canvas.getByLabelText("Ulica i numer", { exact: false });
  await userEvent.clear(streetInput);
  await userEvent.type(streetInput, "ul. Nowa 5");

  await waitFor(async () => {
    await expect(streetInput).toHaveValue("ul. Nowa 5");
  });
});
