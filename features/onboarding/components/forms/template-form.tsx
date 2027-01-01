"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, toast } from "@szum-tech/design-system";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import * as React from "react";
import { type DefaultValues, useForm } from "react-hook-form";
import { DEFAULT_TEMPLATE_NAME, DEFAULT_TEMPLATE_STEPS } from "~/features/onboarding/constants/defaults";
import { TemplateFormFields } from "~/features/templates/components/forms/template-form-fields";
import { type TemplateFormData, templateSchema } from "~/features/templates/schemas/template-schema";
import type { RedirectAction } from "~/lib/action-types";

type TemplateFormProps = {
  defaultValues?: DefaultValues<TemplateFormData> | null;
  onContinueAction(formData: TemplateFormData): RedirectAction;
  onBackAction(): void;
};

export function TemplateForm({ defaultValues, onContinueAction, onBackAction }: TemplateFormProps) {
  const form = useForm<TemplateFormData>({
    defaultValues: defaultValues ?? {
      description: null,
      name: DEFAULT_TEMPLATE_NAME,
      steps: DEFAULT_TEMPLATE_STEPS
    },
    resolver: zodResolver(templateSchema)
  });

  async function handleSubmit(data: TemplateFormData) {
    const result = await onContinueAction(data);

    if (!result.success) {
      toast.error("Błąd", { description: result.error });
    }
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(handleSubmit)}>
      <div className="container-xl">
        <TemplateFormFields form={form} />
      </div>

      <div className="flex justify-between gap-4 pt-12">
        <Button onClick={onBackAction} startIcon={<ArrowLeftIcon />} type="button" variant="outline">
          Wróć
        </Button>
        <Button endIcon={<ArrowRightIcon />} loading={form.formState.isSubmitting} type="submit">
          Dalej
        </Button>
      </div>
    </form>
  );
}
