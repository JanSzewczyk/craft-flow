"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, toast } from "@szum-tech/design-system";
import * as React from "react";
import { type DefaultValues, useForm, useFormState } from "react-hook-form";
import { BrandingFormFields, type LogoState } from "~/features/contractor/components/form/branding-form-fields";
import { type BrandingFormData, brandingSchema } from "~/features/contractor/schemas/branding-schema";
import { DEFAULT_BRAND_COLOR } from "~/features/onboarding/constants/branding-colors";
import type { ActionResponse } from "~/lib/action-types";

function getInitialLogoState(defaultValues?: DefaultValues<BrandingFormData> | null): LogoState {
  if (defaultValues?.logoUrl) {
    return { mode: "url", url: defaultValues.logoUrl as string };
  }
  return { mode: "none" };
}

type BrandingFormProps = {
  defaultValues?: DefaultValues<BrandingFormData> | null;
  onSaveAction(data: BrandingFormData): ActionResponse;
  uploadLogoAction(formData: FormData): ActionResponse<{ url: string }>;
  deleteLogoAction?(logoUrl: string): ActionResponse<void>;
  onValuesChange?(values: Partial<BrandingFormData>): void;
};

export function BrandingForm({
  defaultValues,
  onSaveAction,
  uploadLogoAction,
  deleteLogoAction,
  onValuesChange
}: BrandingFormProps) {
  const [logoState, setLogoState] = React.useState<LogoState>(() => getInitialLogoState(defaultValues));
  const [files, setFiles] = React.useState<Array<File>>([]);

  const form = useForm<BrandingFormData>({
    defaultValues: defaultValues ?? { brandColor: DEFAULT_BRAND_COLOR, logoUrl: null },
    resolver: zodResolver(brandingSchema)
  });

  const { isDirty, isSubmitting } = useFormState({ control: form.control });

  React.useEffect(() => {
    // biome-ignore lint/nursery/useReactCompiler: `form.watch` subscription; the compiler skips this component
    const subscription = form.watch((value) => {
      onValuesChange?.({ brandColor: value.brandColor, logoUrl: value.logoUrl });
    });
    return () => subscription.unsubscribe();
  }, [form, onValuesChange]);

  async function handleUpload(
    files: Array<File>,
    options: {
      onProgress(file: File, progress: number): void;
      onSuccess(file: File): void;
      onError(file: File, error: Error): void;
    }
  ) {
    const file = files[0];
    if (!file) return;

    options.onProgress(file, 50);

    const formData = new FormData();
    formData.append("file", file);

    const result = await uploadLogoAction(formData);

    if (result.success) {
      options.onProgress(file, 100);
      options.onSuccess(file);
      form.setValue("logoUrl", result.data.url, { shouldDirty: true });
      setLogoState({ file, mode: "file" });
      toast.success("Logo przesłane");
    } else {
      options.onError(file, new Error(result.error));
      toast.error("Błąd", { description: result.error });
    }
  }

  async function handleRemoveLogo() {
    const currentUrl = form.getValues("logoUrl");
    if (currentUrl && deleteLogoAction) {
      await deleteLogoAction(currentUrl);
    }
    form.setValue("logoUrl", "", { shouldDirty: true, shouldValidate: false });
    setFiles([]);
    setLogoState({ mode: "none" });
  }

  async function handleSubmit(data: BrandingFormData) {
    const result = await onSaveAction(data);

    if (result.success) {
      toast.success(result.message ?? "Zapisano");
      form.reset(data);
    } else {
      toast.error("Błąd", { description: result.error });
    }
  }

  const handleFileReject = React.useCallback((file: File, message: string) => {
    toast(message, {
      description: `"${file.name.length > 20 ? `${file.name.slice(0, 20)}...` : file.name}" has been rejected`
    });
  }, []);

  return (
    <form className="w-full max-w-xl gap-6" noValidate onSubmit={form.handleSubmit(handleSubmit)}>
      <BrandingFormFields
        files={files}
        form={form}
        logoState={logoState}
        onFileReject={handleFileReject}
        onFilesChange={setFiles}
        onRemoveLogo={handleRemoveLogo}
        onUpload={handleUpload}
      />

      <div className="flex justify-end gap-3 pt-4">
        <Button disabled={!isDirty} onClick={() => form.reset()} type="button" variant="outline">
          Anuluj
        </Button>
        <Button disabled={!isDirty} loading={isSubmitting} type="submit">
          Zapisz zmiany
        </Button>
      </div>
    </form>
  );
}
