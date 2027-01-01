export const PlanId = {
  BASIC: "basic",
  PREMIUM: "premium",
  STANDARD: "standard"
} as const;

export type PlanId = (typeof PlanId)[keyof typeof PlanId];

export type PhotoResolution = "standard" | "hd" | "4k";

export type PlanLimits = {
  projectsPerMonth: number | null;
  templates: number | null;
  photosPerProject: number | null;
  photoResolution: PhotoResolution;
  branding: boolean;
  whitelabelEmails: boolean;
  supportResponseHours: number | null;
};

export type Plan = {
  id: PlanId;
  name: string;
  price: number;
  currency: string;
  description: string;
  trial: boolean;
  featured: boolean;
  features: ReadonlyArray<string>;
  limits: PlanLimits;
  clerkSlug: string;
};

export const PLANS: ReadonlyArray<Plan> = [
  {
    clerkSlug: "basic",
    currency: "PLN",
    description: "Idealne na start – kontroluj projekty i buduj zaufanie klientów.",
    featured: false,
    features: [
      "Do 5 nowych projektów miesięcznie",
      "Do 2 szablonów etapów",
      "Do 10 zdjęć na projekt",
      "Dostęp do historii i archiwum",
      "Portal klienta (logowanie)",
      "Standardowa jakość zdjęć",
      "Wsparcie e-mail (do 48h)"
    ],
    id: PlanId.BASIC,
    limits: {
      branding: false,
      photoResolution: "standard",
      photosPerProject: 10,
      projectsPerMonth: 5,
      supportResponseHours: 48,
      templates: 2,
      whitelabelEmails: false
    },
    name: "Basic",
    price: 79,
    trial: true
  },
  {
    clerkSlug: "standard",
    currency: "PLN",
    description: "Dla rozwijających się warsztatów – własny branding i bez limitów zdjęć.",
    featured: true,
    features: [
      "Do 20 nowych projektów miesięcznie",
      "Do 10 szablonów etapów",
      "Nieograniczona liczba zdjęć HD",
      "Dostęp do historii i archiwum",
      "Portal klienta (logowanie)",
      "Własne logo i kolory (branding)",
      "Maile systemowe z Twoim wyglądem",
      "Wsparcie e-mail (do 24h)"
    ],
    id: PlanId.STANDARD,
    limits: {
      branding: true,
      photoResolution: "hd",
      photosPerProject: null,
      projectsPerMonth: 20,
      supportResponseHours: 24,
      templates: 10,
      whitelabelEmails: true
    },
    name: "Standard",
    price: 149,
    trial: false
  },
  {
    clerkSlug: "premium",
    currency: "PLN",
    description: "Bez kompromisów – nieograniczone możliwości i priorytetowe wsparcie.",
    featured: false,
    features: [
      "Nieograniczona liczba projektów",
      "Nieograniczona liczba szablonów",
      "Nieograniczona liczba zdjęć 4K",
      "Dostęp do historii i archiwum",
      "Portal klienta (logowanie)",
      "Własne logo i kolory (branding)",
      "Maile systemowe z Twoim wyglądem",
      "Priorytetowe wsparcie (czat)"
    ],
    id: PlanId.PREMIUM,
    limits: {
      branding: true,
      photoResolution: "4k",
      photosPerProject: null,
      projectsPerMonth: null,
      supportResponseHours: null,
      templates: null,
      whitelabelEmails: true
    },
    name: "Premium",
    price: 299,
    trial: false
  }
];
