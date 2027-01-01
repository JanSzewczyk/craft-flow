"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@szum-tech/design-system";
import { useForm } from "react-hook-form";
import { TemplateStepFormFields } from "~/features/templates/components/forms/template-step-form-fields";
import { type TemplateStepFormData, templateStepSchema } from "~/features/templates/schemas/template-schema";

type TemplateStepFormDialogProps = {
  onOpenChange(open: boolean): void;
  onSubmit(step: TemplateStepFormData): void;
  mode?: "create" | "edit";
  defaultValues?: TemplateStepFormData | null;
};

export function TemplateStepFormDialog({
  onOpenChange,
  onSubmit,
  mode = "create",
  defaultValues
}: TemplateStepFormDialogProps) {
  const form = useForm<TemplateStepFormData>({
    defaultValues: defaultValues ?? {},
    resolver: zodResolver(templateStepSchema)
  });

  function handleSubmit(data: TemplateStepFormData) {
    onSubmit(data);
    onOpenChange(false);
  }

  return (
    <Dialog defaultOpen onOpenChange={onOpenChange}>
      <DialogContent showCloseButton width="md">
        <DialogHeader>
          <DialogTitle>{mode === "create" ? "Dodaj nowy etap" : "Edytuj etap"}</DialogTitle>
          <DialogDescription>Wprowadź szczegóły kolejnego kroku w procesie</DialogDescription>
        </DialogHeader>

        <TemplateStepFormFields form={form} />

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Anuluj</Button>
          </DialogClose>
          <Button onClick={form.handleSubmit(handleSubmit)}>{mode === "create" ? "Dodaj" : "Zapisz"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
