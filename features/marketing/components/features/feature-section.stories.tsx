import { ArrowRight, Shield, Users } from "lucide-react";

import { expect } from "storybook/test";
import preview from "~/.storybook/preview";
import { FeatureSection } from "./feature-section";

const meta = preview.meta({
  component: FeatureSection,
  parameters: {
    layout: "fullscreen"
  },
  tags: ["autodocs"],
  title: "Marketing/Features/Feature Section"
});

export const MinimalFeature = meta.story({
  args: {
    heading: "Zarządzaj swoim warsztatem",
    illustration: <div>Illustration placeholder</div>
  }
});

MinimalFeature.test("Renders heading, illustration, and no optional elements", async ({ canvas, step }) => {
  await step("Renders heading and illustration", async () => {
    await expect(canvas.getByRole("heading", { name: "Zarządzaj swoim warsztatem" })).toBeVisible();
    await expect(canvas.getByText("Illustration placeholder")).toBeVisible();
  });

  await step("Does not render optional elements when props are omitted", async () => {
    await expect(canvas.queryByRole("list", { name: "Szczegóły funkcji" })).toBeNull();
    await expect(canvas.queryByRole("link")).toBeNull();
  });
});

export const FullFeature = meta.story({
  args: {
    badge: { icon: Users, label: "Nowość", variant: "primary" },
    ctaHref: "/sign-up",
    ctaIcon: <ArrowRight className="size-4" />,
    ctaLabel: "Rozpocznij teraz",
    description: "Daj klientom wgląd w postępy projektu w czasie rzeczywistym.",
    featurePoints: [
      { description: "Pełna baza klientów", icon: Users, title: "Zarządzanie klientami" },
      { description: "Szyfrowanie end-to-end", icon: Shield, title: "Bezpieczeństwo danych" }
    ],
    heading: "Portal dla Twoich klientów",
    illustration: <div>Full illustration</div>,
    layout: "reversed",
    stats: [
      { label: "Aktywnych warsztatów", value: "500+" },
      { label: "Zadowolonych klientów", value: "98%" }
    ]
  }
});

FullFeature.test("Renders all expected content and CTA link", async ({ canvas, step }) => {
  await step("Renders heading, description, badge, features, and stats", async () => {
    await expect(canvas.getByRole("heading", { name: "Portal dla Twoich klientów" })).toBeVisible();
    await expect(canvas.getByText("Daj klientom wgląd w postępy projektu w czasie rzeczywistym.")).toBeVisible();
    await expect(canvas.getByText("Nowość")).toBeVisible();
    await expect(canvas.getByText("Zarządzanie klientami")).toBeVisible();
    await expect(canvas.getByText("Bezpieczeństwo danych")).toBeVisible();
    await expect(canvas.getByText("500+")).toBeVisible();
    await expect(canvas.getByText("Aktywnych warsztatów")).toBeVisible();
    await expect(canvas.getByText("98%")).toBeVisible();
    await expect(canvas.getByText("Zadowolonych klientów")).toBeVisible();
  });

  await step("Renders CTA button with correct href", async () => {
    const ctaLink = canvas.getByRole("link", { name: "Rozpocznij teraz" });
    await expect(ctaLink).toBeVisible();
    await expect(ctaLink).toHaveAttribute("href", "/sign-up");
  });
});
