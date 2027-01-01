"use client";

import {
  Button,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  Sortable,
  SortableItem,
  Textarea
} from "@szum-tech/design-system";

import { InfoIcon, PlusIcon } from "lucide-react";
import * as React from "react";
import { type FieldArrayWithId, type UseFormReturn, useFieldArray } from "react-hook-form";
import { TemplateStepFormDialog } from "~/features/templates/components/forms/template-step-form-dialog";
import { TemplateStepItemForm } from "~/features/templates/components/forms/template-step-item";
import type { TemplateFormData, TemplateStepFormData } from "~/features/templates/schemas/template-schema";

type TemplateFormFieldsProps = {
  form: UseFormReturn<TemplateFormData>;
  /** Show the "PRO TIP" hint box — use in create flow */
  showProTip?: boolean;
};

export function TemplateFormFields({ form, showProTip = false }: TemplateFormFieldsProps) {
  const stepsFields = useFieldArray({ control: form.control, name: "steps" });
  const [isAddDialogOpen, setIsAddDialogOpen] = React.useState(false);

  const stepsCount = stepsFields.fields.length;

  function handleSortChange(sorted: Array<FieldArrayWithId<TemplateFormData, "steps">>) {
    stepsFields.replace(sorted.map(({ title, description }) => ({ description, title })));
  }

  function handleAddStep(step: TemplateStepFormData) {
    stepsFields.append({ description: step.description, title: step.title });
  }

  function handleUpdateStep(index: number, updated: TemplateStepFormData) {
    stepsFields.update(index, { description: updated.description, title: updated.title });
  }

  function handleRemoveStep(index: number) {
    stepsFields.remove(index);
  }

  return (
    <FieldGroup>
      {/* Name */}
      <Field data-invalid={!!form.formState.errors.name}>
        <FieldLabel htmlFor="template-name">Nazwa szablonu</FieldLabel>
        <Input id="template-name" placeholder="np. Produkcja Stołu Loft" {...form.register("name")} />
        <FieldError errors={[form.formState.errors.name]} />
      </Field>

      {/* Description */}
      <Field data-invalid={!!form.formState.errors.description}>
        <FieldLabel htmlFor="template-description">
          Opis <span className="text-mute">(opcjonalny)</span>
        </FieldLabel>
        <Textarea
          id="template-description"
          placeholder="Krótki opis szablonu..."
          rows={3}
          {...form.register("description", { setValueAs: (val) => val || null })}
        />
        <FieldError errors={[form.formState.errors.description]} />
      </Field>

      {/* Steps */}
      <Field data-invalid={!!form.formState.errors.steps}>
        <div className="flex items-center justify-between">
          <FieldLabel>Etapy procesu</FieldLabel>
          <span className="text-muted-foreground text-xs">
            {stepsCount} {stepsCount === 1 ? "etap" : stepsCount < 5 ? "etapy" : "etapów"}
          </span>
        </div>
        <FieldError errors={[form.formState.errors.steps as { message?: string } | undefined]} />

        <Sortable
          className="space-y-2"
          getItemValue={(s) => s.id}
          onValueChange={handleSortChange}
          strategy="vertical"
          value={stepsFields.fields}
        >
          {stepsFields.fields.map((field, index) => (
            <SortableItem asChild key={field.id} value={field.id}>
              <div>
                <TemplateStepItemForm
                  canRemove={stepsCount > 1}
                  onRemove={() => handleRemoveStep(index)}
                  onUpdate={(updated) => handleUpdateStep(index, updated)}
                  templateStep={{ description: field.description ?? null, title: field.title }}
                />
              </div>
            </SortableItem>
          ))}
        </Sortable>

        <Button
          className="border-dashed"
          fullWidth
          onClick={() => setIsAddDialogOpen(true)}
          startIcon={<PlusIcon />}
          variant="outline"
        >
          Dodaj kolejny etap
        </Button>
      </Field>

      {/* Pro Tip */}
      {showProTip ? (
        <div className="bg-primary/5 border-primary/20 flex gap-3 rounded-lg border p-4">
          <InfoIcon aria-hidden="true" className="text-primary mt-0.5 size-4 shrink-0" />
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wider uppercase">Pro Tip</p>
            <p className="text-body-sm text-muted-foreground">
              Etapy możesz dowolnie przesuwać, aby zmieniać kolejność realizacji zadania. Każdy szablon dostępny do
              odtworzenia na wielu projektach.
            </p>
          </div>
        </div>
      ) : null}

      {/* Add step dialog */}
      {isAddDialogOpen ? <TemplateStepFormDialog onOpenChange={setIsAddDialogOpen} onSubmit={handleAddStep} /> : null}
    </FieldGroup>
  );
}
