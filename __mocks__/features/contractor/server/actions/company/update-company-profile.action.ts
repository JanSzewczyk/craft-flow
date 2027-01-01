import { fn } from "storybook/test";

export const updateCompanyProfileAction = fn(
  async () => ({ error: "Nie udało się zaktualizować danych firmy", success: false as const }) as unknown as never
).mockName("updateCompanyProfileAction");
