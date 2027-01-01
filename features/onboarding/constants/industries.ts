export const INDUSTRIES = [
  { label: "Stolarstwo", value: "stolarstwo" },
  { label: "Hydraulika", value: "hydraulika" },
  { label: "Elektryka", value: "elektryka" },
  { label: "Remonty", value: "remonty" },
  { label: "Malarstwo", value: "malarstwo" },
  { label: "Dekarstwo", value: "dekarstwo" },
  { label: "Podłogi", value: "podlogi" },
  { label: "Ogrodnictwo", value: "ogrodnictwo" },
  { label: "HVAC", value: "hvac" },
  { label: "Inna", value: "inna" }
] as const;

export type Industry = (typeof INDUSTRIES)[number]["value"];
