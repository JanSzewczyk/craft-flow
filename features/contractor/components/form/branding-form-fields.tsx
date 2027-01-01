"use client";

import {
  Button,
  ColorPicker,
  ColorPickerArea,
  ColorPickerContent,
  ColorPickerEyeDropper,
  ColorPickerHueSlider,
  ColorPickerInput,
  ColorPickerSwatch,
  ColorPickerTrigger,
  ColorSwatch,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadItemMetadata,
  FileUploadItemPreview,
  FileUploadList,
  Input,
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
  RadioGroup,
  RadioGroupItem
} from "@szum-tech/design-system";
import { cn } from "@szum-tech/design-system/utils";
import { ImageIcon, XIcon } from "lucide-react";
import Image from "next/image";
import { Controller, type UseFormReturn } from "react-hook-form";
import type { BrandingFormData } from "~/features/contractor/schemas/branding-schema";
import { BRAND_COLOR_PRESETS } from "~/features/onboarding/constants/branding-colors";

export type LogoState = { mode: "none" } | { mode: "url"; url: string } | { mode: "file"; file: File };

type BrandingFormFieldsProps = {
  form: UseFormReturn<BrandingFormData>;
  logoState: LogoState;
  files: Array<File>;
  onFilesChange(files: Array<File>): void;
  onUpload(
    files: Array<File>,
    options: {
      onProgress(file: File, progress: number): void;
      onSuccess(file: File): void;
      onError(file: File, error: Error): void;
    }
  ): Promise<void>;
  onRemoveLogo(): void;
  onFileReject(file: File, message: string): void;
};

function getFilenameFromUrl(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    return pathname.split("/").pop() ?? "logo";
  } catch {
    return "logo";
  }
}

export function BrandingFormFields({
  form,
  logoState,
  files,
  onFilesChange,
  onUpload,
  onRemoveLogo,
  onFileReject
}: BrandingFormFieldsProps) {
  return (
    <FieldGroup>
      <Field>
        <FieldLabel>Logo firmy</FieldLabel>
        {logoState.mode === "url" ? (
          <Item role="listitem" variant="outline">
            <ItemMedia variant="image">
              <Image alt="Logo firmy" className="max-h-16 max-w-32" height="64" src={logoState.url} width="64" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{getFilenameFromUrl(logoState.url)}</ItemTitle>
            </ItemContent>
            <ItemActions>
              <Button onClick={onRemoveLogo} size="icon" variant="ghost">
                <XIcon />
              </Button>
            </ItemActions>
          </Item>
        ) : null}
        {logoState.mode === "none" ? (
          <FileUpload
            accept="image/png, image/jpeg, image/svg+xml"
            maxFiles={1}
            maxSize={2 * 1024 * 1024}
            onFileReject={onFileReject}
            onUpload={onUpload}
            onValueChange={onFilesChange}
            value={files}
          >
            <FileUploadDropzone className="flex flex-col items-center justify-center gap-3 p-8">
              <div className="bg-muted rounded-full p-3">
                <ImageIcon className="text-muted-foreground size-6" />
              </div>
              <div className="text-center">
                <p className="text-body-sm text-foreground font-medium">Kliknij lub przeciągnij plik</p>
                <p className="text-body-xs text-muted-foreground mt-1">PNG, JPG lub SVG (max 2MB)</p>
              </div>
            </FileUploadDropzone>
          </FileUpload>
        ) : null}
        {logoState.mode === "file" ? (
          <FileUpload
            accept="image/png, image/jpeg, image/svg+xml"
            maxFiles={1}
            maxSize={2 * 1024 * 1024}
            onFileReject={onFileReject}
            onUpload={onUpload}
            onValueChange={onFilesChange}
            value={files}
          >
            <FileUploadList orientation="horizontal">
              {files.map((file) => (
                <FileUploadItem className="w-full" key={file.name} value={file}>
                  <FileUploadItemPreview />
                  <FileUploadItemMetadata />
                  <FileUploadItemDelete asChild onClick={onRemoveLogo}>
                    <Button aria-label={`Remove ${file.name}`} size="icon-sm" variant="ghost">
                      ✕
                    </Button>
                  </FileUploadItemDelete>
                </FileUploadItem>
              ))}
            </FileUploadList>
          </FileUpload>
        ) : null}
        <FieldError errors={[form.formState.errors.logoUrl]} />
      </Field>

      <Controller
        control={form.control}
        name="brandColor"
        render={({ field: { onChange, value, ...fieldProps }, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="brand-color">Kolor przewodni</FieldLabel>
            <div className="space-y-6">
              <RadioGroup
                aria-invalid={!!fieldState.error}
                className="flex flex-row"
                onValueChange={onChange}
                orientation="horizontal"
                value={value}
                {...fieldProps}
              >
                {BRAND_COLOR_PRESETS.map((color) => (
                  <label
                    className="has-focus-visible:border-ring has-focus-visible:ring-ring/50 flex-0 rounded border border-transparent has-focus-visible:ring"
                    key={color.value}
                  >
                    <RadioGroupItem aria-label={color.label} className="sr-only" value={color.value} />
                    <ColorSwatch
                      className={cn(
                        "cursor-pointer transition-all",
                        value === color.value ? "ring-primary ring-2" : ""
                      )}
                      style={{ backgroundColor: color.value }}
                    />
                  </label>
                ))}
              </RadioGroup>

              <div className="flex flex-row gap-2">
                <ColorPicker defaultFormat="hex" onValueChange={onChange} value={value}>
                  <ColorPickerTrigger asChild>
                    <button aria-label="Pick Color" type="button">
                      <ColorPickerSwatch className="size-8" style={{ backgroundColor: value }} />
                    </button>
                  </ColorPickerTrigger>
                  <ColorPickerContent>
                    <ColorPickerArea />
                    <div className="flex items-center gap-2">
                      <ColorPickerEyeDropper />
                      <ColorPickerHueSlider />
                    </div>
                    <ColorPickerInput withoutAlpha />
                  </ColorPickerContent>
                </ColorPicker>

                <Input
                  aria-invalid={!!fieldState.error}
                  id="brand-color"
                  name="brandColor"
                  onChange={onChange}
                  value={value}
                />
              </div>
            </div>

            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
    </FieldGroup>
  );
}
