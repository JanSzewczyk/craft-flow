import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  Input,
  Select,
  SelectContent,
  SelectItem
} from "@szum-tech/design-system";
import * as React from "react";
import { Controller, type UseFormReturn, useFormState } from "react-hook-form";
import type { CompanyDetailsFormData } from "~/features/contractor/schemas";
import { INDUSTRIES } from "~/features/onboarding/constants/industries";

type CompanyProfileFormFieldsProps = {
  form: UseFormReturn<CompanyDetailsFormData>;
};

export function CompanyProfileFormFields({ form }: CompanyProfileFormFieldsProps) {
  const [showAddress, setShowAddress] = React.useState(() => !!form.getValues("address"));
  const { errors } = useFormState({ control: form.control });

  function handleAddressToggle(checked: boolean) {
    setShowAddress(checked);
    if (checked) {
      form.setValue(
        "address",
        { additionalInfo: null, city: "", country: "Polska", postalCode: "", street: "" },
        { shouldDirty: true }
      );
    } else {
      form.setValue("address", null, { shouldDirty: true });
      form.clearErrors("address");
    }
  }

  return (
    <FieldGroup>
      <FieldSet>
        <FieldLegend>Dane Twojej firmy</FieldLegend>
        <FieldDescription>
          Podaj podstawowe informacje o swojej firmie. Nazwa i branża są wymagane; NIP i REGON są opcjonalne i służą do
          identyfikacji w dokumentach.
        </FieldDescription>
        <FieldGroup>
          <Field data-invalid={!!errors.companyName}>
            <FieldLabel htmlFor="companyName">Nazwa firmy</FieldLabel>
            <Input
              autoComplete="organization"
              id="companyName"
              invalid={!!errors.companyName}
              placeholder="np. Stolarnia u Jana"
              {...form.register("companyName")}
            />
            <FieldError errors={[errors.companyName]} />
          </Field>

          <Controller
            control={form.control}
            name="industry"
            render={({ field: { onChange, ...fieldProps }, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="industry">Branża</FieldLabel>
                <Select
                  className="w-full"
                  invalid={fieldState.invalid}
                  onValueChange={onChange}
                  placeholder="Wybierz branżę"
                  {...fieldProps}
                >
                  <SelectContent>
                    {INDUSTRIES.map((industry) => (
                      <SelectItem key={industry.value} value={industry.value}>
                        {industry.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Field data-invalid={!!errors.nip}>
            <FieldLabel htmlFor="nip">
              NIP <span className="text-muted-foreground">(opcjonalny)</span>
            </FieldLabel>
            <Input
              id="nip"
              invalid={!!errors.nip}
              placeholder="np. 1234567890"
              {...form.register("nip", { setValueAs: (val) => val || null })}
            />
            <FieldError errors={[errors.nip]} />
          </Field>

          <Field data-invalid={!!errors.regon}>
            <FieldLabel htmlFor="regon">
              REGON <span className="text-muted-foreground">(opcjonalny)</span>
            </FieldLabel>
            <Input
              id="regon"
              invalid={!!errors.regon}
              placeholder="np. 123456789"
              {...form.register("regon", { setValueAs: (val) => val || null })}
            />
            <FieldError errors={[errors.regon]} />
          </Field>
        </FieldGroup>
      </FieldSet>

      <FieldSet>
        <FieldLegend>Twoje dane kontaktowe</FieldLegend>
        <FieldDescription>
          Podaj dane kontaktowe, pod którymi Twoi klienci będą mogli się z Tobą skontaktować. Adres e-mail jest wymagany
          i będzie widoczny na fakturach.
        </FieldDescription>
        <FieldGroup>
          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="email">Publiczny e-mail</FieldLabel>
            <Input
              autoComplete="email"
              id="email"
              invalid={!!errors.email}
              placeholder="np. kontakt@firma.pl"
              type="email"
              {...form.register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>

          <Field data-invalid={!!errors.phone}>
            <FieldLabel htmlFor="phone">
              Telefon <span className="text-muted-foreground">(opcjonalny)</span>
            </FieldLabel>
            <Input
              autoComplete="tel"
              id="phone"
              invalid={!!errors.phone}
              placeholder="np. +48 123 456 789"
              type="tel"
              {...form.register("phone", { setValueAs: (val) => val || null })}
            />
            <FieldError errors={[errors.phone]} />
          </Field>
        </FieldGroup>
      </FieldSet>

      <FieldSet>
        <FieldLegend>Adres siedziby Twojej firmy</FieldLegend>

        <FieldGroup>
          <Field orientation="horizontal">
            <Checkbox checked={showAddress} id="show-address" onCheckedChange={handleAddressToggle} />
            <FieldContent>
              <FieldLabel htmlFor="show-address">Chcę podać adres siedziby firmy</FieldLabel>
              <FieldDescription>
                Po zaznaczeniu pojawią się pola adresowe. Ulica, kod pocztowy i miasto staną się wymagane — adres
                zostanie dołączony do faktur i dokumentów.
              </FieldDescription>
            </FieldContent>
          </Field>

          {showAddress ? (
            <React.Fragment>
              <Field data-invalid={!!errors.address?.street}>
                <FieldLabel htmlFor="address-street">Ulica i numer</FieldLabel>
                <Input
                  id="address-street"
                  invalid={!!errors.address?.street}
                  placeholder="np. ul. Główna 1"
                  {...form.register("address.street")}
                />
                <FieldError errors={[errors.address?.street]} />
              </Field>

              <Field data-invalid={!!errors.address?.additionalInfo}>
                <FieldLabel htmlFor="address-additionalInfo">
                  Informacje dodatkowe <span className="text-muted-foreground">(opcjonalne)</span>
                </FieldLabel>
                <Input
                  id="address-additionalInfo"
                  invalid={!!errors.address?.additionalInfo}
                  placeholder="np. piętro 3, biuro 12"
                  {...form.register("address.additionalInfo", { setValueAs: (val) => val || null })}
                />
                <FieldError errors={[errors.address?.additionalInfo]} />
              </Field>

              <div className="grid grid-cols-1 gap-7 sm:grid-cols-3">
                <Field data-invalid={!!errors.address?.city}>
                  <FieldLabel htmlFor="address-city">Miasto</FieldLabel>
                  <Input
                    id="address-city"
                    invalid={!!errors.address?.city}
                    placeholder="np. Warszawa"
                    {...form.register("address.city")}
                  />
                  <FieldError errors={[errors.address?.city]} />
                </Field>
                <Field data-invalid={!!errors.address?.postalCode}>
                  <FieldLabel htmlFor="address-postalCode">Kod pocztowy</FieldLabel>
                  <Input
                    id="address-postalCode"
                    invalid={!!errors.address?.postalCode}
                    placeholder="np. 00-001"
                    {...form.register("address.postalCode")}
                  />
                  <FieldError errors={[errors.address?.postalCode]} />
                </Field>
                <Field data-invalid={!!errors.address?.country}>
                  <FieldLabel htmlFor="address-country">Kraj</FieldLabel>
                  <Input
                    id="address-country"
                    invalid={!!errors.address?.country}
                    placeholder="np. Polska"
                    {...form.register("address.country")}
                  />
                  <FieldError errors={[errors.address?.country]} />
                </Field>
              </div>
            </React.Fragment>
          ) : null}
        </FieldGroup>
      </FieldSet>
    </FieldGroup>
  );
}
