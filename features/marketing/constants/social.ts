/**
 * Social media links data
 */
export const SOCIAL_LINKS = [
  { href: "https://facebook.com/craftflow", icon: "facebook" as const, label: "Facebook" },
  { href: "https://twitter.com/craftflow", icon: "twitter" as const, label: "Twitter" },
  { href: "https://linkedin.com/company/craftflow", icon: "linkedin" as const, label: "LinkedIn" }
] as const;

export type SocialIcon = (typeof SOCIAL_LINKS)[number]["icon"];
export type SocialLink = (typeof SOCIAL_LINKS)[number];
