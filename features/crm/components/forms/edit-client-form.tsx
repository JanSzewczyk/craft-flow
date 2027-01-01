"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, toast } from "@szum-tech/design-system";
import * as React from "react";
import { useForm } from "react-hook-form";
import { ClientFormFields } from "~/features/crm/components/forms/client-form-fields";
import { type ClientFormData, clientSchema } from "~/features/crm/schemas/client-schema";
import type { Client } from "~/features/crm/types/client";
import type { ActionResponse } from "~/lib/action-types";

type EditClientFormProps = {
  clientId: string;
  defaultValues: ClientFormData;
  isEmailLocked: boolean;
  onUpdateAction(id: string, data: ClientFormData): ActionResponse<Client>;
};

export function EditClientForm({ clientId, defaultValues, isEmailLocked, onUpdateAction }: EditClientFormProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<ClientFormData>({
    defaultValues,
    resolver: zodResolver(clientSchema)
  });

  async function handleSubmit(data: ClientFormData) {
    setIsSubmitting(true);
    try {
      const result = await onUpdateAction(clientId, data);
      if (result.success) {
        toast.success("Sukces", { description: result.message ?? "Dane klienta zostały zaktualizowane" });
      } else {
        toast.error("Błąd", { description: result.error });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-6" noValidate onSubmit={form.handleSubmit(handleSubmit)}>
      <ClientFormFields form={form} isEmailLocked={isEmailLocked} />
      <div className="flex justify-end">
        <Button loading={isSubmitting} type="submit">
          Zapisz zmiany
        </Button>
      </div>
    </form>
  );
}
