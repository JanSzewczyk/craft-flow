export type EmailVariable = {
  placeholder: string;
  description: string;
};

export const EMAIL_VARIABLES: Array<EmailVariable> = [
  { description: "Imię i nazwisko klienta", placeholder: "{{clientName}}" },
  { description: "Nazwa projektu", placeholder: "{{projectName}}" },
  { description: "Nazwa Twojej firmy", placeholder: "{{companyName}}" },
  { description: "Data bieżąca", placeholder: "{{date}}" }
];
