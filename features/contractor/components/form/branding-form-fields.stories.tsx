import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@szum-tech/design-system";
import { useForm } from "react-hook-form";
// biome-ignore lint/style/noRestrictedImports: scoping queries to one element needs `within`, and the test context has no equivalent
import { expect, fn, within } from "storybook/test";
import preview from "~/.storybook/preview";
import { type BrandingFormData, brandingSchema } from "~/features/contractor/schemas/branding-schema";
import { brandingFormBuilder } from "~/features/contractor/test/builders";

import { BrandingFormFields, type LogoState } from "./branding-form-fields";

/*
 * Test plan:
 * 1. EmptyLogo — logoState.mode = "none"
 *    - Renders file upload dropzone
 *    - Renders brand color field and preset swatches
 *    - Dropzone is visible with upload text
 *    - onFilesChange is called when files change
 * 2. WithUrl — logoState.mode = "url", logo is an external URL
 *    - Renders logo item with image and remove button
 *    - Does not render the file upload dropzone
 *    - Clicking remove button calls onRemoveLogo
 * 3. WithFile — logoState.mode = "file", file uploaded
 *    - Renders file list (not dropzone)
 *    - File remove button calls onRemoveLogo
 */

type FormWrapperProps = {
  defaultValues?: Partial<BrandingFormData>;
  logoState?: LogoState;
  files?: Array<File>;
  onFilesChange?(files: Array<File>): void;
  onUpload?(
    files: Array<File>,
    options: {
      onProgress(file: File, progress: number): void;
      onSuccess(file: File): void;
      onError(file: File, error: Error): void;
    }
  ): Promise<void>;
  onRemoveLogo?(): void;
  onFileReject?(file: File, message: string): void;
  onSubmit?(data: BrandingFormData): void;
};

function FormWrapper({
  defaultValues,
  logoState = { mode: "none" },
  files = [],
  onFilesChange,
  onUpload,
  onRemoveLogo,
  onFileReject,
  onSubmit
}: FormWrapperProps) {
  const form = useForm<BrandingFormData>({
    defaultValues: {
      brandColor: "#2563EB",
      logoUrl: null,
      ...defaultValues
    },
    resolver: zodResolver(brandingSchema)
  });

  return (
    <form noValidate onSubmit={form.handleSubmit((data) => onSubmit?.(data))}>
      <BrandingFormFields
        files={files}
        form={form}
        logoState={logoState}
        onFileReject={onFileReject ?? (() => undefined)}
        onFilesChange={onFilesChange ?? (() => undefined)}
        onRemoveLogo={onRemoveLogo ?? (() => undefined)}
        onUpload={onUpload ?? (() => Promise.resolve())}
      />
      <Button className="mt-4" type="submit">
        Zapisz
      </Button>
    </form>
  );
}

const meta = preview.meta({
  component: FormWrapper,
  parameters: {
    layout: "padded"
  },
  title: "Features/Contractor/Form/Branding Form Fields"
});

const brandingData = brandingFormBuilder.one({
  overrides: { brandColor: "#2563EB" }
});

// ---------------------------------------------------------------------------
// Story 1: Empty logo (mode: "none")
// ---------------------------------------------------------------------------

export const EmptyLogo = meta.story({
  args: {
    logoState: { mode: "none" },
    onFileReject: fn(),
    onFilesChange: fn(),
    onRemoveLogo: fn()
  },
  render: (args) => (
    <FormWrapper
      logoState={args.logoState}
      onFileReject={args.onFileReject}
      onFilesChange={args.onFilesChange}
      onRemoveLogo={args.onRemoveLogo}
    />
  )
});

EmptyLogo.test("Renders all expected content", async ({ canvas, step }) => {
  await step("Upload dropzone is visible", async () => {
    await expect(canvas.getByText("Kliknij lub przeciągnij plik")).toBeVisible();
    await expect(canvas.getByText("PNG, JPG lub SVG (max 2MB)")).toBeVisible();
  });

  await step("Brand color section is visible", async () => {
    await expect(canvas.getByText("Kolor przewodni")).toBeVisible();
    await expect(canvas.getByLabelText("Pick Color")).toBeVisible();
  });

  await step("Preset color swatches are visible", async () => {
    await expect(canvas.getByRole("radio", { name: "Niebieski" })).toBeInTheDocument();
    await expect(canvas.getByRole("radio", { name: "Fioletowy" })).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Story 2: With URL logo (mode: "url")
// ---------------------------------------------------------------------------

const urlLogoState: LogoState = {
  mode: "url",
  url: "https://placehold.co/64x64/2563EB/white?text=Logo"
};

export const WithUrl = meta.story({
  args: {
    logoState: urlLogoState,
    onRemoveLogo: fn()
  },
  render: (args) => (
    <FormWrapper
      defaultValues={{ brandColor: brandingData.brandColor, logoUrl: urlLogoState.url }}
      logoState={args.logoState}
      onRemoveLogo={args.onRemoveLogo}
    />
  )
});

WithUrl.test("Renders logo item instead of dropzone", async ({ canvas, step }) => {
  await step("Logo image is visible", async () => {
    const img = canvas.getByRole("img", { name: "Logo firmy" });
    await expect(img).toBeVisible();
  });

  await step("Upload dropzone is not rendered", async () => {
    await expect(canvas.queryByText("Kliknij lub przeciągnij plik")).not.toBeInTheDocument();
  });
});

WithUrl.test("Clicking remove button calls onRemoveLogo", async ({ canvas, userEvent, args }) => {
  const listItem = canvas.getByRole("listitem");
  const removeButton = within(listItem).getByRole("button");
  await userEvent.click(removeButton);
  await expect(args.onRemoveLogo).toHaveBeenCalledOnce();
});

// ---------------------------------------------------------------------------
// Story 3: With file logo (mode: "file")
// ---------------------------------------------------------------------------

const mockFile = new File(["content"], "logo.png", { type: "image/png" });
const fileLogoState: LogoState = { file: mockFile, mode: "file" };

export const WithFile = meta.story({
  args: {
    logoState: fileLogoState,
    onFilesChange: fn(),
    onRemoveLogo: fn()
  },
  render: (args) => (
    <FormWrapper
      defaultValues={{ brandColor: brandingData.brandColor, logoUrl: null }}
      files={[mockFile]}
      logoState={args.logoState}
      onFilesChange={args.onFilesChange}
      onRemoveLogo={args.onRemoveLogo}
    />
  )
});

WithFile.test("Renders file list instead of dropzone", async ({ canvas }) => {
  await expect(canvas.queryByText("Kliknij lub przeciągnij plik")).not.toBeInTheDocument();
});

WithFile.test("Clicking file remove button calls onRemoveLogo", async ({ canvas, userEvent, args }) => {
  const removeButton = canvas.getByRole("button", { name: /remove logo\.png/i });
  await userEvent.click(removeButton);
  await expect(args.onRemoveLogo).toHaveBeenCalledOnce();
});
