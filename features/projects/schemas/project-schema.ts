import { z } from "zod";

import { clientSchema } from "~/features/crm/schemas/client-schema";

export const projectClientSchema = z.discriminatedUnion("mode", [
  z
    .object({
      clientId: z.string().min(1, "Klient jest wymagany"),
      mode: z.literal("existing")
    })
    .extend(clientSchema.partial().shape),
  z
    .object({
      clientId: z.string().optional(),
      mode: z.literal("new")
    })
    .extend(clientSchema.shape)
]);

export const projectSchema = z.object({
  client: projectClientSchema,
  description: z.string().max(500, "Opis nie może przekraczać 500 znaków").nullable(),
  name: z.string().min(3, "Nazwa musi mieć co najmniej 3 znaki").max(100, "Nazwa nie może przekraczać 100 znaków"),
  templateId: z.string().min(1, "Szablon jest wymagany")
});

export type ProjectFormData = z.infer<typeof projectSchema>;
