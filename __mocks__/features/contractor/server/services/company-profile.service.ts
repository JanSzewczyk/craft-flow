import { fn } from "storybook/test";
import { companyProfileBuilder } from "~/features/contractor/test/builders";

const defaultProfile = companyProfileBuilder.one({
  overrides: {
    address: {
      additionalInfo: null,
      city: "Warszawa",
      country: "Polska",
      createdAt: new Date("2024-01-01"),
      id: "addr-1",
      postalCode: "00-001",
      street: "ul. Przykładowa 1",
      updatedAt: new Date("2024-01-01")
    },
    companyName: "Stolarnia u Jana",
    email: "kontakt@stolarnia.pl",
    industry: "stolarstwo",
    nip: "1234567890",
    phone: "+48 123 456 789",
    regon: "123456789"
  }
});

export const getCompanyProfile = fn(async () => [null, defaultProfile] as [null, typeof defaultProfile]).mockName(
  "getCompanyProfile"
);
