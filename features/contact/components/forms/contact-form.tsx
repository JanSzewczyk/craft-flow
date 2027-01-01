"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  Select,
  SelectContent,
  SelectItem,
  Textarea,
  toast
} from "@szum-tech/design-system";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { type ContactFormData, contactFormSchema } from "~/features/contact/schemas/contact-schema";
import type { ActionResponse } from "~/lib/action-types";

type ContactFormProps = {
  onSubmitAction: (data: ContactFormData) => ActionResponse;
};

export function ContactForm({ onSubmitAction }: ContactFormProps) {
  const form = useForm<ContactFormData>({
    defaultValues: {
      email: "",
      message: "",
      name: "",
      subject: "other"
    },
    resolver: zodResolver(contactFormSchema)
  });

  async function handleSubmit(data: ContactFormData) {
    const result = await onSubmitAction(data);
    if (result.success) {
      toast.success("Wiadomość wysłana!", {
        description: "Dziękujemy za wiadomość. Odezwiemy się w ciągu 24 godzin."
      });
      form.reset();
    } else {
      toast.error("Błąd wysyłania", {
        description: result.error || "Nie udało się wysłać wiadomości"
      });
    }
  }

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={form.handleSubmit(handleSubmit)}>
      <FieldGroup>
        <Field data-invalid={!!form.formState.errors.name}>
          <FieldLabel htmlFor="name">Imię i nazwisko</FieldLabel>
          <Input
            aria-describedby={form.formState.errors.name ? "name-error" : undefined}
            aria-invalid={!!form.formState.errors.name}
            autoComplete="name"
            id="name"
            placeholder="np. Jan Kowalski"
            {...form.register("name")}
          />
          <FieldError errors={[form.formState.errors.name]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.email}>
          <FieldLabel htmlFor="email">Adres e-mail</FieldLabel>
          <Input
            aria-describedby={form.formState.errors.email ? "email-error" : undefined}
            aria-invalid={!!form.formState.errors.email}
            autoComplete="email"
            id="email"
            placeholder="np. jan@firma.pl"
            type="email"
            {...form.register("email")}
          />
          <FieldError errors={[form.formState.errors.email]} />
        </Field>

        <Controller
          control={form.control}
          name="subject"
          render={({ field: { onChange, ...fieldProps }, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="subject">Temat</FieldLabel>
              <Select
                aria-describedby={fieldState.invalid ? "subject-error" : undefined}
                invalid={fieldState.invalid}
                onValueChange={onChange}
                placeholder="Wybierz temat"
                {...fieldProps}
              >
                <SelectContent>
                  <SelectItem value="demo">Prezentacja systemu (Demo)</SelectItem>
                  <SelectItem value="pricing">Zapytanie o cennik</SelectItem>
                  <SelectItem value="support">Pomoc techniczna</SelectItem>
                  <SelectItem value="other">Inne</SelectItem>
                </SelectContent>
              </Select>

              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <Field data-invalid={!!form.formState.errors.message}>
          <FieldLabel htmlFor="message">Wiadomość</FieldLabel>
          <Textarea
            aria-describedby={form.formState.errors.message ? "message-error" : undefined}
            aria-invalid={!!form.formState.errors.message}
            id="message"
            placeholder="Opisz swoje pytanie lub problem..."
            rows={5}
            {...form.register("message")}
          />
          <FieldError errors={[form.formState.errors.message]} />
        </Field>
      </FieldGroup>

      <Button fullWidth loading={form.formState.isSubmitting} type="submit">
        {form.formState.isSubmitting ? "Wysyłanie..." : "Wyślij wiadomość"}
      </Button>
    </form>
  );
}
