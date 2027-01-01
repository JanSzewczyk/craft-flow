import { z } from "zod";

export const signUpSchema = z
  .object({
    confirmPassword: z.string().min(1, { message: "Potwierdzenie hasła jest wymagane" }),
    email: z.email({ message: "Podaj prawidłowy adres e-mail" }),
    firstName: z.string().min(1, { message: "Imię jest wymagane" }),
    lastName: z.string().min(1, { message: "Nazwisko jest wymagane" }),
    password: z.string().min(8, { message: "Hasło musi mieć co najmniej 8 znaków" })
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Hasła nie są zgodne",
    path: ["confirmPassword"]
  });

export type SignUpFormData = z.output<typeof signUpSchema>;
