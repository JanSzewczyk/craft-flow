"use client";

import {
  Badge,
  Button,
  Card,
  CardContent,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle
} from "@szum-tech/design-system";

import { ArrowRightIcon, CheckCircle2Icon, CheckIcon, SparklesIcon } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import type { Plan } from "~/features/billing/constants";
import type { PlanFeatureFlags } from "~/features/billing/server";

type OnboardingSuccessProps = {
  plan: Plan;
  features: PlanFeatureFlags;
  companyName: string;
  hasBranding: boolean;
  hasEmail: boolean;
  templateCount: number;
};

const CONFETTI_COLORS = [
  "var(--color-primary)",
  "color-mix(in oklch, var(--color-primary) 50%, transparent)",
  "color-mix(in oklch, var(--color-primary) 80%, white)"
];

export function OnboardingSuccess({
  plan,
  features,
  companyName,
  hasBranding,
  hasEmail,
  templateCount
}: OnboardingSuccessProps) {
  const confetti = React.useMemo(
    () =>
      Array.from({ length: 50 }, (_, i) => ({
        // biome-ignore lint/nursery/useReactCompiler: random confetti, generated once per mount
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        // biome-ignore lint/nursery/useReactCompiler: random confetti, generated once per mount
        delay: `${Math.random() * 3}s`,
        // biome-ignore lint/nursery/useReactCompiler: random confetti, generated once per mount
        duration: `${2 + Math.random() * 3}s`,
        id: i,
        // biome-ignore lint/nursery/useReactCompiler: random confetti, generated once per mount
        left: `${Math.random() * 100}%`
      })),
    []
  );

  const steps = [
    { label: "Firma", show: true, value: companyName },
    {
      done: hasBranding,
      label: "Branding",
      show: features.branding,
      value: hasBranding ? "Skonfigurowano" : "Pominięto"
    },
    { label: "Szablony", show: true, value: `${templateCount} etapów gotowych` },
    {
      done: hasEmail,
      label: "E-mail",
      show: features.whitelabelEmails,
      value: hasEmail ? "Szablon zapisany" : "Pominięto"
    }
  ].filter((s) => s.show);

  return (
    <div>
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {confetti.map((piece) => (
          <div
            className="animate-confetti absolute top-0 h-3 w-2 rounded-sm opacity-0"
            key={piece.id}
            style={
              {
                "--delay": piece.delay,
                "--duration": piece.duration,
                backgroundColor: piece.color,
                left: piece.left
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="flex flex-col items-center gap-12 py-12">
        {/* Hero */}
        <div className="animate-pop-in flex flex-col items-center gap-6 text-center">
          <div className="relative inline-block">
            <div className="from-primary/30 to-primary-container/30 absolute inset-0 scale-150 animate-pulse rounded-full bg-linear-to-br blur-2xl" />
            <div className="from-primary to-primary-container relative flex h-32 w-32 items-center justify-center rounded-full bg-linear-to-br shadow-xl">
              <CheckIcon className="size-16 text-white" strokeWidth={3} />
            </div>
          </div>
          <div>
            <h1 className="text-heading-h1 text-foreground mb-2">Twój warsztat jest gotowy!</h1>
            <p className="text-body-lg text-muted-foreground max-w-md">
              Stworzyliśmy dla Ciebie Projekt Demo, aby pokazać możliwości CraftFlow
            </p>
          </div>
        </div>

        {/* Summary Card */}
        <Card className="animate-pop-in w-full max-w-4xl overflow-hidden">
          <CardContent className="grid grid-cols-1 p-0 md:grid-cols-2">
            {/* Left: Plan */}
            <div className="border-border p-8 md:border-r">
              <div className="mb-6 flex items-center gap-2">
                <span className="text-muted-foreground text-small uppercase">Twój Plan</span>
                <Badge variant="secondary">Aktywny</Badge>
              </div>
              <h3 className="text-heading-h2 mb-2">{plan.name}</h3>
              <p className="text-body-sm text-muted-foreground mb-8">
                Wszystkie narzędzia potrzebne do skalowania Twojego warsztatu.
              </p>

              <Item variant="outline">
                <ItemMedia variant="icon">
                  <SparklesIcon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>Demo Project Ready</ItemTitle>
                  <ItemDescription>Zasoby, harmonogram i budżet</ItemDescription>
                </ItemContent>
              </Item>
            </div>

            {/* Right: Completed Steps */}
            <div className="p-8">
              <span className="text-muted-foreground text-small mb-6 block uppercase">Konfiguracja zakończona</span>
              <div className="flex flex-col gap-4">
                {steps.map((step) => (
                  <div className="flex items-center gap-3" key={step.label}>
                    <CheckCircle2Icon
                      className={`size-5 shrink-0 ${step.done === false ? "text-muted-foreground" : "text-primary"}`}
                    />
                    <div>
                      <p className="text-muted-foreground text-body-xs uppercase">{step.label}</p>
                      <p className="text-body-sm text-foreground font-semibold">{step.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="animate-pop-in flex w-full max-w-sm flex-col gap-3">
          <Button asChild endIcon={<ArrowRightIcon />} size="lg">
            <Link href="/app/dashboard">Otwórz Dashboard</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/app/settings">Przejdź do konfiguracji warsztatu</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
