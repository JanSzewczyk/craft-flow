import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  Switch
} from "@szum-tech/design-system";

import { BarChart3Icon, MailIcon, ShieldIcon } from "lucide-react";
import { useState } from "react";
import { BrandLogo } from "~/components/ui/brand-logo";

export type CookiePreferences = { analytics: boolean; marketing: boolean };

type CookieSettingsModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (preferences: CookiePreferences) => void;
  onRejectOptional: () => void;
  defaultPreferences?: CookiePreferences;
};

const COOKIE_CATEGORIES = [
  {
    alwaysOn: true,
    description: "Wymagane do działania Clerka, Stripe i Firebase",
    icon: ShieldIcon,
    id: "essential" as const,
    name: "Niezbędne"
  },
  {
    alwaysOn: false,
    description: "Pomóż nam ulepszać wydajność dashboardu",
    icon: BarChart3Icon,
    id: "analytics" as const,
    name: "Analityczne"
  },
  {
    alwaysOn: false,
    description: "Pozwól nam przesyłać personalizowane porady przez Resend",
    icon: MailIcon,
    id: "marketing" as const,
    name: "Marketingowe"
  }
] as const;

export function CookieSettingsModal({
  open,
  onOpenChange,
  onSave,
  onRejectOptional,
  defaultPreferences = { analytics: true, marketing: false }
}: CookieSettingsModalProps) {
  const [preferences, setPreferences] = useState<CookiePreferences>(defaultPreferences);

  const getChecked = (id: (typeof COOKIE_CATEGORIES)[number]["id"]) => {
    if (id === "essential") return true;
    return preferences[id];
  };

  const handleToggle = (id: (typeof COOKIE_CATEGORIES)[number]["id"], value: boolean) => {
    if (id === "essential") return;
    setPreferences((prev) => ({ ...prev, [id]: value }));
  };

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent showCloseButton width="md">
        <DialogHeader>
          <BrandLogo />
          <DialogTitle className="mt-4">Ustawienia prywatności</DialogTitle>
          <DialogDescription>
            Zdecyduj, które dane możemy przetwarzać, aby ulepszać Twój cyfrowy warsztat.
          </DialogDescription>
        </DialogHeader>

        <ItemGroup>
          {COOKIE_CATEGORIES.map((category) => {
            const Icon = category.icon;
            return (
              <Item key={category.id}>
                <ItemMedia variant="icon">
                  <Icon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{category.name}</ItemTitle>
                  <ItemDescription>{category.description}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Switch
                    aria-label={category.name}
                    checked={getChecked(category.id)}
                    disabled={category.alwaysOn}
                    onCheckedChange={(value) => handleToggle(category.id, value)}
                  />
                </ItemActions>
              </Item>
            );
          })}
        </ItemGroup>

        <DialogFooter className="mt-2 flex-col gap-3 sm:flex-row">
          <DialogClose asChild>
            <Button className="flex-1" onClick={onRejectOptional} variant="outline">
              Odrzuć opcjonalne
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button className="flex-1" onClick={() => onSave(preferences)}>
              Zapisz preferencje
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
