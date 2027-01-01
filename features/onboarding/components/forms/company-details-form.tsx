"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, AlertTitle, Button, toast } from "@szum-tech/design-system";
import { ArrowRightIcon, InfoIcon } from "lucide-react";
import { type DefaultValues, useForm } from "react-hook-form";
import { CompanyProfileFormFields } from "~/features/contractor/components/form/company-profile-form-fields";
import {
  type CompanyDetailsFormData,
  companyDetailsSchema
} from "~/features/contractor/schemas/company-details-schema";
import type { RedirectAction } from "~/lib/action-types";

type CompanyDetailsFormProps = {
  defaultValues?: DefaultValues<CompanyDetailsFormData> | null;
  onContinueAction(formData: CompanyDetailsFormData): RedirectAction;
};

export function CompanyDetailsForm({ defaultValues, onContinueAction }: CompanyDetailsFormProps) {
  const form = useForm<CompanyDetailsFormData>({
    defaultValues: defaultValues ?? { address: null },
    resolver: zodResolver(companyDetailsSchema)
  });

  async function handleSubmit(data: CompanyDetailsFormData) {
    const result = await onContinueAction(data);

    if (!result.success) {
      toast.error("Błąd", { description: result.error });
    }
  }

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={form.handleSubmit(handleSubmit)}>
      <div className="container-xl w-full space-y-6">
        <CompanyProfileFormFields form={form} />

        <Alert>
          <InfoIcon />
          <AlertTitle>Ustawienia możesz później zmienić w panelu</AlertTitle>
        </Alert>
      </div>

      <div className="flex justify-end gap-4 pt-6">
        <Button loading={form.formState.isSubmitting} startIcon={<ArrowRightIcon />} type="submit">
          Dalej
        </Button>
      </div>
    </form>
  );
}
