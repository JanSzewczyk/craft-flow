import { z } from "zod";

export const brandingSchema = z.object({
  brandColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Nieprawidłowy kolor HEX"),
  logoUrl: z.url().nullable()
});

export type BrandingFormData = z.output<typeof brandingSchema>;
