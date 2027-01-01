"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Field, FieldError, FieldGroup, FieldLabel, Input, toast } from "@szum-tech/design-system";
import * as React from "react";
import { useForm } from "react-hook-form";
import {
  type ForgotPasswordVerifyFormData,
  forgotPasswordVerifySchema
} from "~/features/auth/schemas/forgot-password-schema";

type ForgotPasswordVerifyFormProps = {
  onSubmit: (data: ForgotPasswordVerifyFormData) => Promise<{ error?: string }>;
};

export function ForgotPasswordVerifyForm({ onSubmit }: ForgotPasswordVerifyFormProps) {
  const form = useForm<ForgotPasswordVerifyFormData>({
    defaultValues: {
      code: "",
      confirmPassword: "",
      password: ""
    },
    resolver: zodResolver(forgotPasswordVerifySchema)
  });

  async function handleSubmit(data: ForgotPasswordVerifyFormData) {
    const result = await onSubmit(data);
    if (result.error) {
      toast.error("Błąd resetowania hasła", { description: result.error });
    }
  }

  return (
    <div className="bg-card border-border flex w-full flex-col gap-6 rounded-2xl border p-8 shadow-sm">
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-card-foreground text-2xl font-bold tracking-tight">Ustaw nowe hasło</h1>
        <p className="text-muted-foreground text-sm">Wprowadź kod z e-maila i ustaw nowe hasło.</p>
      </div>

      <form className="flex flex-col gap-4" noValidate onSubmit={form.handleSubmit(handleSubmit)}>
        <FieldGroup>
          <Field data-invalid={!!form.formState.errors.code}>
            <FieldLabel htmlFor="code">Kod weryfikacyjny</FieldLabel>
            <Input
              aria-describedby={form.formState.errors.code ? "code-error" : undefined}
              aria-invalid={!!form.formState.errors.code}
              autoComplete="one-time-code"
              id="code"
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              {...form.register("code")}
            />
            <FieldError errors={[form.formState.errors.code]} />
          </Field>

          <Field data-invalid={!!form.formState.errors.password}>
            <FieldLabel htmlFor="password">Nowe hasło</FieldLabel>
            <Input
              aria-describedby={form.formState.errors.password ? "password-error" : undefined}
              aria-invalid={!!form.formState.errors.password}
              autoComplete="new-password"
              id="password"
              placeholder="••••••••"
              type="password"
              {...form.register("password")}
            />
            <FieldError errors={[form.formState.errors.password]} />
          </Field>

          <Field data-invalid={!!form.formState.errors.confirmPassword}>
            <FieldLabel htmlFor="confirmPassword">Potwierdź nowe hasło</FieldLabel>
            <Input
              aria-describedby={form.formState.errors.confirmPassword ? "confirmPassword-error" : undefined}
              aria-invalid={!!form.formState.errors.confirmPassword}
              autoComplete="new-password"
              id="confirmPassword"
              placeholder="••••••••"
              type="password"
              {...form.register("confirmPassword")}
            />
            <FieldError errors={[form.formState.errors.confirmPassword]} />
          </Field>
        </FieldGroup>

        <Button fullWidth loading={form.formState.isSubmitting} type="submit">
          {form.formState.isSubmitting ? "Resetowanie..." : "Resetuj hasło"}
        </Button>
      </form>
    </div>
  );
}
