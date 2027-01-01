import {
  BuildingIcon,
  CircleHelpIcon,
  FileTextIcon,
  HardHatIcon,
  LayoutDashboardIcon,
  type LucideIcon,
  MailIcon,
  PaletteIcon,
  SettingsIcon,
  UsersIcon
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  segment: string;
};

export type NavGroup = {
  label: string;
  segment: string;
  icon: LucideIcon;
  items: Array<NavItem>;
};

export const MAIN_NAV_ITEMS: Array<NavItem> = [
  { href: "/app/dashboard", icon: LayoutDashboardIcon, label: "Panel sterowania", segment: "dashboard" },
  { href: "/app/projects", icon: HardHatIcon, label: "Projekty", segment: "projects" },
  { href: "/app/clients", icon: UsersIcon, label: "Klienci", segment: "clients" },
  { href: "/app/templates", icon: FileTextIcon, label: "Szablony", segment: "templates" }
];

export const COMPANY_NAV_GROUP: NavGroup = {
  icon: BuildingIcon,
  items: [
    { href: "/app/company", icon: BuildingIcon, label: "Dane firmy", segment: "company" },
    { href: "/app/branding", icon: PaletteIcon, label: "Branding", segment: "branding" },
    { href: "/app/email-notifications", icon: MailIcon, label: "Powiadomienia", segment: "email-notifications" }
  ],
  label: "Moja firma",
  segment: "company-group"
};

export const BOTTOM_NAV_ITEMS: Array<NavItem> = [
  { href: "/app/settings", icon: SettingsIcon, label: "Ustawienia", segment: "settings" },
  { href: "/app/help", icon: CircleHelpIcon, label: "Pomoc", segment: "help" }
];
