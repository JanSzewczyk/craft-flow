"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, FieldGroup, toast } from "@szum-tech/design-system";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import * as React from "react";
import { type DefaultValues, useForm } from "react-hook-form";
import { BrandingFormFields, type LogoState } from "~/features/contractor/components";
import { type BrandingFormData, brandingSchema } from "~/features/contractor/schemas/branding-schema";
import { DEFAULT_BRAND_COLOR } from "~/features/onboarding/constants/branding-colors";
import type { ActionResponse, RedirectAction } from "~/lib/action-types";

function getInitialLogoState(defaultValues?: DefaultValues<BrandingFormData> | null): LogoState {
  if (defaultValues?.logoUrl) {
    return { mode: "url", url: defaultValues.logoUrl as string };
  }
  return { mode: "none" };
}

type BrandingFormProps = {
  defaultValues?: DefaultValues<BrandingFormData> | null;
  onContinueAction(formData: BrandingFormData): RedirectAction;
  uploadLogoAction(formData: FormData): ActionResponse<{ url: string }>;
  deleteLogoAction?(logoUrl: string): ActionResponse<void>;
  onBackAction(): void;
  onValuesChange?(values: Partial<BrandingFormData>): void;
};

export function BrandingForm({
  defaultValues,
  onContinueAction,
  uploadLogoAction,
  deleteLogoAction,
  onBackAction,
  onValuesChange
}: BrandingFormProps) {
  const [logoState, setLogoState] = React.useState<LogoState>(() => getInitialLogoState(defaultValues));
  const [files, setFiles] = React.useState<Array<File>>([]);

  const form = useForm<BrandingFormData>({
    defaultValues: defaultValues ?? { brandColor: DEFAULT_BRAND_COLOR },
    resolver: zodResolver(brandingSchema)
  });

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
      form.setValue("logoUrl", result.data.url);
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
    form.setValue("logoUrl", "", { shouldValidate: false });
    setFiles([]);
    setLogoState({ mode: "none" });
  }

  async function handleSubmit(data: BrandingFormData) {
    const result = await onContinueAction(data);

    if (!result.success) {
      toast.error("Błąd", { description: result.error });
    }
  }

  const handleFileReject = React.useCallback((file: File, message: string) => {
    toast(message, {
      description: `"${file.name.length > 20 ? `${file.name.slice(0, 20)}...` : file.name}" has been rejected`
    });
  }, []);

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={form.handleSubmit(handleSubmit)}>
      <FieldGroup className="container-xl">
        <BrandingFormFields
          files={files}
          form={form}
          logoState={logoState}
          onFileReject={handleFileReject}
          onFilesChange={setFiles}
          onRemoveLogo={handleRemoveLogo}
          onUpload={handleUpload}
        />
      </FieldGroup>

      <div className="flex justify-between gap-4 pt-6">
        <Button onClick={onBackAction} startIcon={<ArrowLeftIcon />} variant="outline">
          Wróć
        </Button>
        <Button endIcon={<ArrowRightIcon />} loading={form.formState.isSubmitting} type="submit">
          Dalej
        </Button>
      </div>
    </form>
  );
}
