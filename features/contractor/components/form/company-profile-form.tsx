"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, toast } from "@szum-tech/design-system";
import { useRouter } from "next/navigation";
import * as React from "react";
import { type DefaultValues, useForm } from "react-hook-form";
import {
  type CompanyDetailsFormData,
  companyDetailsSchema
} from "~/features/contractor/schemas/company-details-schema";
import type { RedirectAction } from "~/lib/action-types";

import { CompanyProfileFormFields } from "./company-profile-form-fields";

type CompanyProfileFormProps = {
  defaultValues?: DefaultValues<CompanyDetailsFormData> | null;
  onSaveAction(data: CompanyDetailsFormData): RedirectAction;
};

export function CompanyProfileForm({ defaultValues, onSaveAction }: CompanyProfileFormProps) {
  const router = useRouter();
  const form = useForm<CompanyDetailsFormData>({
    defaultValues: defaultValues ?? {},
    resolver: zodResolver(companyDetailsSchema)
  });

  async function handleSubmit(data: CompanyDetailsFormData) {
    const result = await onSaveAction(data);

    if (!result.success) {
      toast.error("Błąd", { description: result.error });
    }
  }

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={form.handleSubmit(handleSubmit)}>
      <CompanyProfileFormFields form={form} />

      <div className="flex justify-end gap-3 pt-4">
        <Button onClick={() => router.push("/app/company")} type="button" variant="outline">
          Anuluj
        </Button>
        <Button disabled={!form.formState.isDirty} loading={form.formState.isSubmitting} type="submit">
          Zapisz zmiany
        </Button>
      </div>
    </form>
  );
}
