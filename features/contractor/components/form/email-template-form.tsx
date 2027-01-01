"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, toast } from "@szum-tech/design-system";
import { type DefaultValues, useForm } from "react-hook-form";
import { EmailTemplateFormFields } from "~/features/contractor/components/form/email-template-form-fields";
import { type EmailFormData, emailSchema } from "~/features/contractor/schemas/email-schema";
import type { EmailTemplate } from "~/features/contractor/server";
import { DEFAULT_EMAIL_BODY, DEFAULT_EMAIL_SUBJECT } from "~/features/onboarding/constants";
import type { ActionResponse } from "~/lib/action-types";

type EmailTemplateFormProps = {
  defaultValues?: DefaultValues<EmailFormData> | null;
  onSaveAction(data: EmailFormData): ActionResponse<EmailTemplate>;
};

export function EmailTemplateForm({ defaultValues, onSaveAction }: EmailTemplateFormProps) {
  const form = useForm<EmailFormData>({
    defaultValues: defaultValues ?? {
      emailBody: DEFAULT_EMAIL_BODY,
      emailSubject: DEFAULT_EMAIL_SUBJECT
    },
    resolver: zodResolver(emailSchema)
  });

  async function handleSubmit(data: EmailFormData) {
    const result = await onSaveAction(data);

    if (result.success) {
      toast.success(result.message ?? "Zapisano");
      form.reset(data, {
        keepDirty: false,
        keepDirtyValues: false
      });
    } else {
      toast.error("Błąd", { description: result.error });
    }
  }

  return (
    <form className="flex max-w-xl flex-col gap-6" noValidate onSubmit={form.handleSubmit(handleSubmit)}>
      <EmailTemplateFormFields form={form} />

      <div className="flex justify-end gap-3 pt-4">
        <Button disabled={!form.formState.isDirty} onClick={() => form.reset()} type="button" variant="outline">
          Anuluj
        </Button>
        <Button disabled={!form.formState.isDirty} loading={form.formState.isSubmitting} type="submit">
          Zapisz zmiany
        </Button>
      </div>
    </form>
  );
}
