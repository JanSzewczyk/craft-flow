export const BRAND_COLOR_PRESETS = [
  { label: "Niebieski", value: "#2563EB" },
  { label: "Fioletowy", value: "#7C3AED" },
  { label: "Bursztynowy", value: "#F59E0B" },
  { label: "Zielony", value: "#10B981" },
  { label: "Czerwony", value: "#EF4444" }
] as const;

export const DEFAULT_BRAND_COLOR = BRAND_COLOR_PRESETS[0].value;
