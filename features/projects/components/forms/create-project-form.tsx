"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  Input,
  Select,
  SelectContent,
  SelectItem,
  Textarea,
  toast
} from "@szum-tech/design-system";
import { useRouter } from "next/navigation";
import * as React from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import type { Client } from "~/features/crm/types/client";
import { type ProjectFormData, projectSchema } from "~/features/projects/schemas/project-schema";
import type { Template } from "~/features/templates/server/db/schema";
import type { RedirectAction } from "~/lib/action-types";

type CreateProjectFormProps = {
  clients: Array<Client>;
  templates: Array<Template>;
  onCreateAction(data: ProjectFormData): RedirectAction;
};

export function CreateProjectForm({ clients, templates, onCreateAction }: CreateProjectFormProps) {
  const router = useRouter();

  const form = useForm<ProjectFormData>({
    defaultValues: {
      client: {
        mode: "existing"
      }
    },
    resolver: zodResolver(projectSchema)
  });

  const clientMode = useWatch({ control: form.control, name: "client.mode" });

  function switchToNew() {
    form.setValue("client", { email: "", mode: "new", name: "", phone: null });
  }

  function switchToExisting() {
    form.setValue("client", { clientId: "", mode: "existing" });
  }

  async function handleSubmit(data: ProjectFormData) {
    const result = await onCreateAction(data);
    if (!result.success) {
      toast.error("Błąd", { description: result.error });
    }
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(handleSubmit)}>
      <FieldGroup>
        <FieldSet>
          <FieldLegend>Szczegóły projektu</FieldLegend>
          <FieldDescription>Podaj nazwię i opis nowego projektu</FieldDescription>

          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.name}>
              <FieldLabel htmlFor="project-name">Nazwa projektu</FieldLabel>
              <Input
                id="project-name"
                invalid={!!form.formState.errors.name}
                placeholder="np. Remont łazienki"
                {...form.register("name")}
              />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
          </FieldGroup>

          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.description}>
              <FieldLabel htmlFor="project-description">
                Opis <span className="text-mute">(Opcjonalne)</span>
              </FieldLabel>
              <Textarea
                id="project-description"
                invalid={!!form.formState.errors.description}
                placeholder="Krótki opis zakresu prac..."
                rows={3}
                {...form.register("description", { setValueAs: (val: string) => val || null })}
              />
              <FieldError errors={[form.formState.errors.description]} />
            </Field>
          </FieldGroup>
        </FieldSet>

        <FieldSet>
          <FieldLegend>Szablon etapów</FieldLegend>
          <FieldDescription>Wybierz szablon, który zdefiniuje etapy projektu</FieldDescription>

          <FieldGroup>
            <Controller
              control={form.control}
              name="templateId"
              render={({ field: { onChange, value, ...rest }, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="project-template">Szablon</FieldLabel>
                  <Select
                    className="w-full"
                    invalid={fieldState.invalid}
                    onValueChange={onChange}
                    placeholder="Wybierz szablon..."
                    value={value}
                    {...rest}
                  >
                    <SelectContent>
                      {templates.map((template) => (
                        <SelectItem key={template.id} value={template.id}>
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </FieldGroup>
        </FieldSet>

        <FieldSet>
          <div className="flex flex-row items-end justify-between">
            <div>
              <FieldLegend>Klient</FieldLegend>
              <FieldDescription>
                {clientMode === "existing"
                  ? "Przypisz istniejącego klienta do projektu"
                  : "Utwórz nowego klienta i przypisz go do projektu"}
              </FieldDescription>
            </div>
            {clientMode === "existing" ? (
              <Button onClick={switchToNew} size="sm" type="button" variant="secondary">
                + Nowy klient
              </Button>
            ) : (
              <Button onClick={switchToExisting} size="sm" type="button" variant="ghost">
                Wybierz istniejącego
              </Button>
            )}
          </div>

          <FieldGroup>
            {clientMode === "existing" ? (
              <Controller
                control={form.control}
                name="client.clientId"
                render={({ field, fieldState }) => {
                  const selectedClient = clients.find((c) => c.id === field.value) ?? null;
                  return (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="client-combobox">Klient</FieldLabel>
                      <Combobox
                        filter={(client, query) => {
                          const q = query.toLowerCase();
                          return client.name.toLowerCase().includes(q) || client.email.toLowerCase().includes(q);
                        }}
                        isItemEqualToValue={(a, b) => a.id === b.id}
                        items={clients}
                        itemToStringLabel={(client) => client.name}
                        onValueChange={(client) => field.onChange(client?.id ?? null)}
                        value={selectedClient}
                      >
                        <ComboboxInput
                          aria-invalid={fieldState.invalid}
                          id="client-combobox"
                          placeholder="Wyszukaj klienta..."
                          showClear
                        />
                        <ComboboxContent>
                          <ComboboxEmpty>Brak pasujących klientów</ComboboxEmpty>
                          <ComboboxList>
                            {(client) => (
                              <ComboboxItem key={client.id} value={client}>
                                {client.name}
                                <span className="text-mute">{client.email}</span>
                              </ComboboxItem>
                            )}
                          </ComboboxList>
                        </ComboboxContent>
                      </Combobox>
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  );
                }}
              />
            ) : (
              <React.Fragment>
                <Field data-invalid={!!form.formState.errors.client?.name}>
                  <FieldLabel htmlFor="new-client-name">imię i nazwisko</FieldLabel>
                  <Input
                    id="new-client-name"
                    placeholder="Jan Kowalski"
                    {...form.register("client.name")}
                    invalid={!!form.formState.errors.client?.name}
                  />
                  <FieldError errors={[form.formState.errors.client?.name]} />
                </Field>

                <Field data-invalid={!!form.formState.errors.client?.email}>
                  <FieldLabel htmlFor="new-client-email">E-mail</FieldLabel>
                  <Input
                    id="new-client-email"
                    invalid={!!form.formState.errors.client?.email}
                    placeholder="jan@example.com"
                    type="email"
                    {...form.register("client.email")}
                  />
                  <FieldError errors={[form.formState.errors.client?.email]} />
                </Field>

                <Field data-invalid={!!form.formState.errors.client?.phone}>
                  <FieldLabel htmlFor="new-client-phone">
                    Telefon <span className="text-mute">(Opcjonalne)</span>
                  </FieldLabel>
                  <Input
                    id="new-client-phone"
                    invalid={!!form.formState.errors.client?.phone}
                    placeholder="+48 ..."
                    type="tel"
                    {...form.register("client.phone", { setValueAs: (val: string) => val || null })}
                  />
                  <FieldError errors={[form.formState.errors.client?.phone]} />
                </Field>
              </React.Fragment>
            )}
          </FieldGroup>
        </FieldSet>
      </FieldGroup>

      <div className="flex justify-end gap-3 pt-2">
        <Button onClick={() => router.push("/app/projects")} type="button" variant="secondary">
          Anuluj
        </Button>
        <Button loading={form.formState.isSubmitting} type="submit">
          Utwórz szkic projektu
        </Button>
      </div>
    </form>
  );
}
