export const Role = {
  CLIENT: "CLIENT",
  CONTRACTOR: "CONTRACTOR"
} as const;

export type Role = (typeof Role)[keyof typeof Role];
