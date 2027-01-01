import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Field, FieldError, FieldGroup, FieldLabel, Input, Separator, toast } from "@szum-tech/design-system";
import { ZapIcon } from "lucide-react";
import * as React from "react";
import { useForm } from "react-hook-form";
import { GoogleButton } from "~/features/auth/components/google-button";
import { type SignUpFormData, signUpSchema } from "~/features/auth/schemas/sign-up-schema";

type SignUpFormProps = {
  onEmailSignUp: (data: SignUpFormData) => Promise<{ error?: string }>;
  onGoogleSignUp: () => void;
  variant?: "contractor" | "client";
  defaultEmail?: string;
};

export function SignUpForm({ onEmailSignUp, onGoogleSignUp, variant = "contractor", defaultEmail }: SignUpFormProps) {
  const form = useForm<SignUpFormData>({
    defaultValues: {
      confirmPassword: "",
      email: defaultEmail ?? "",
      firstName: "",
      lastName: "",
      password: ""
    },
    resolver: zodResolver(signUpSchema)
  });

  async function handleSubmit(data: SignUpFormData) {
    const result = await onEmailSignUp(data);
    if (result.error) {
      toast.error("Błąd rejestracji", { description: result.error });
    }
  }

  return (
    <div className="space-y-8">
      <form className="flex flex-col gap-5" noValidate onSubmit={form.handleSubmit(handleSubmit)}>
        <FieldGroup>
          <div className="grid grid-cols-2 gap-4">
            <Field data-invalid={!!form.formState.errors.firstName}>
              <FieldLabel htmlFor="firstName">Imię</FieldLabel>
              <Input
                aria-describedby={form.formState.errors.firstName ? "firstName-error" : undefined}
                aria-invalid={!!form.formState.errors.firstName}
                autoComplete="given-name"
                id="firstName"
                placeholder="Jan"
                type="text"
                {...form.register("firstName")}
              />
              <FieldError errors={[form.formState.errors.firstName]} />
            </Field>

            <Field data-invalid={!!form.formState.errors.lastName}>
              <FieldLabel htmlFor="lastName">Nazwisko</FieldLabel>
              <Input
                aria-describedby={form.formState.errors.lastName ? "lastName-error" : undefined}
                aria-invalid={!!form.formState.errors.lastName}
                autoComplete="family-name"
                id="lastName"
                placeholder="Kowalski"
                type="text"
                {...form.register("lastName")}
              />
              <FieldError errors={[form.formState.errors.lastName]} />
            </Field>
          </div>

          <Field data-invalid={!!form.formState.errors.email}>
            <FieldLabel htmlFor="email">{variant === "contractor" ? "E-mail firmowy" : "E-mail"}</FieldLabel>
            <Input
              aria-describedby={form.formState.errors.email ? "email-error" : undefined}
              aria-invalid={!!form.formState.errors.email}
              autoComplete="email"
              id="email"
              placeholder="nazwa@firma.pl"
              type="email"
              {...form.register("email")}
            />
            <FieldError errors={[form.formState.errors.email]} />
          </Field>

          <Field data-invalid={!!form.formState.errors.password}>
            <FieldLabel htmlFor="password">Hasło</FieldLabel>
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
            <FieldLabel htmlFor="confirmPassword">Potwierdź hasło</FieldLabel>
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

        {/* Clerk's CAPTCHA widget */}
        <div id="clerk-captcha" />
        <Button fullWidth loading={form.formState.isSubmitting} type="submit">
          {variant === "contractor"
            ? form.formState.isSubmitting
              ? "Rejestracja..."
              : "Zacznij darmowy trial"
            : "Zarejestruj się jako klient"}
        </Button>
      </form>

      <div className="relative">
        <Separator orientation="horizontal" />
        <div className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2">
          <span className="bg-card text-muted-foreground px-2 text-xs uppercase">lub</span>
        </div>
      </div>

      <GoogleButton onClick={onGoogleSignUp}>Zarejestruj się przez Google</GoogleButton>
    </div>
  );
}
