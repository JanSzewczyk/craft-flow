import { z } from "zod";

export const emailSchema = z.object({
  emailBody: z.string().min(10, "Treść musi mieć co najmniej 10 znaków"),
  emailSubject: z.string().min(1, "Temat nie może być pusty")
});

export type EmailFormData = z.output<typeof emailSchema>;
