"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, FieldGroup, toast } from "@szum-tech/design-system";
import { ArrowLeftIcon } from "lucide-react";
import { type DefaultValues, useForm } from "react-hook-form";
import { EmailTemplateFormFields } from "~/features/contractor/components";
import { type EmailFormData, emailSchema } from "~/features/contractor/schemas/email-schema";
import { DEFAULT_EMAIL_BODY, DEFAULT_EMAIL_SUBJECT } from "~/features/onboarding/constants";
import type { RedirectAction } from "~/lib/action-types";

type EmailFormProps = {
  defaultValues?: DefaultValues<EmailFormData> | null;
  onContinueAction(formData: EmailFormData): RedirectAction;
  onBackAction(): void;
};

export function EmailForm({ defaultValues, onContinueAction, onBackAction }: EmailFormProps) {
  const form = useForm<EmailFormData>({
    defaultValues: defaultValues ?? {
      emailBody: DEFAULT_EMAIL_BODY,
      emailSubject: DEFAULT_EMAIL_SUBJECT
    },
    resolver: zodResolver(emailSchema)
  });

  async function handleSubmit(data: EmailFormData) {
    const result = await onContinueAction(data);

    if (!result.success) {
      toast.error("Błąd", { description: result.error });
    }
  }

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={form.handleSubmit(handleSubmit)}>
      <FieldGroup className="container-xl">
        <EmailTemplateFormFields form={form} />
      </FieldGroup>

      <div className="flex justify-between gap-4 pt-6">
        <Button onClick={() => onBackAction()} startIcon={<ArrowLeftIcon />} variant="outline">
          Wróć
        </Button>
        <Button loading={form.formState.isSubmitting} type="submit">
          Dalej
        </Button>
      </div>
    </form>
  );
}
