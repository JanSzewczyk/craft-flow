"use client";

import { Field, FieldError, FieldGroup, FieldLabel, Input } from "@szum-tech/design-system";
import { LockIcon } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import type { ClientFormData } from "~/features/crm/schemas/client-schema";

type ClientFormFieldsProps = {
  form: UseFormReturn<ClientFormData>;
  isEmailLocked?: boolean;
};

export function ClientFormFields({ form, isEmailLocked = false }: ClientFormFieldsProps) {
  return (
    <FieldGroup>
      <Field data-invalid={!!form.formState.errors.name}>
        <FieldLabel htmlFor="client-name">Imię i Nazwisko</FieldLabel>
        <Input id="client-name" placeholder="np. Jan Kowalski" {...form.register("name")} />
        <FieldError errors={[form.formState.errors.name]} />
      </Field>

      <Field data-invalid={!!form.formState.errors.email}>
        <FieldLabel htmlFor="client-email">
          E-mail
          {isEmailLocked ? <LockIcon aria-hidden="true" className="text-muted-foreground ml-1 inline size-3" /> : null}
        </FieldLabel>
        <Input
          disabled={isEmailLocked}
          id="client-email"
          placeholder="jan@gmail.com"
          type="email"
          {...form.register("email")}
        />
        <FieldError errors={[form.formState.errors.email]} />
      </Field>

      <Field data-invalid={!!form.formState.errors.phone}>
        <FieldLabel htmlFor="client-phone">
          Telefon <span className="text-mute">(Opcjonalne)</span>
        </FieldLabel>
        <Input
          id="client-phone"
          placeholder="+48 ..."
          type="tel"
          {...form.register("phone", { setValueAs: (val: string) => val || null })}
        />
        <FieldError errors={[form.formState.errors.phone]} />
      </Field>
    </FieldGroup>
  );
}
