"use client";

import { Button, SortableItemHandle } from "@szum-tech/design-system";

import { GripVerticalIcon, PencilIcon, TrashIcon } from "lucide-react";
import * as React from "react";
import { TemplateStepFormDialog } from "~/features/templates/components/forms/template-step-form-dialog";
import type { TemplateStepFormData } from "~/features/templates/schemas";

type TemplateStepItemFormProps = {
  templateStep: TemplateStepFormData;
  canRemove: boolean;
  onUpdate(updatedStep: TemplateStepFormData): void;
  onRemove(): void;
};

export function TemplateStepItemForm({ templateStep, canRemove, onUpdate, onRemove }: TemplateStepItemFormProps) {
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);

  function handleOpenEditDialog() {
    setIsEditModalOpen(true);
  }

  function handleUpdateTemplateStep(updatedStep: TemplateStepFormData) {
    onUpdate(updatedStep);
  }

  return (
    <div className="bg-background flex items-center gap-3 rounded border p-4 transition-colors">
      <SortableItemHandle className="text-muted-foreground hover:text-foreground">
        <GripVerticalIcon className="size-6" />
      </SortableItemHandle>
      <div className="min-w-0 flex-1">
        <h4 className="truncate text-sm font-medium">{templateStep.title}</h4>
        {templateStep.description ? (
          <p className="text-muted-foreground truncate text-xs">{templateStep.description}</p>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        <Button aria-label="Edytuj etap" onClick={handleOpenEditDialog} size="icon" type="button" variant="ghost">
          <PencilIcon className="size-4" />
        </Button>
        {canRemove ? (
          <Button aria-label="Usuń etap" onClick={onRemove} size="icon" type="button" variant="ghost">
            <TrashIcon className="size-4" />
          </Button>
        ) : null}
      </div>

      {isEditModalOpen ? (
        <TemplateStepFormDialog
          defaultValues={templateStep}
          mode="edit"
          onOpenChange={setIsEditModalOpen}
          onSubmit={handleUpdateTemplateStep}
        />
      ) : null}
    </div>
  );
}
