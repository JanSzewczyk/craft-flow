import { z } from "zod";

import { addressSchema } from "~/features/shared/schemas";

export const companyDetailsSchema = z.object({
  address: addressSchema.nullable(),
  companyName: z.string().min(2, "Nazwa firmy musi mieć co najmniej 2 znaki"),
  email: z.email("Nieprawidłowy adres email"),
  industry: z.string().min(1, "Wybierz branżę"),
  nip: z.string().nullable(),
  phone: z
    .string()
    .regex(/^\+?[\d\s\-()/]{7,20}$/, "Nieprawidłowy numer telefonu")
    .nullable(),
  regon: z.string().nullable()
});

export type CompanyDetailsFormData = z.input<typeof companyDetailsSchema>;
