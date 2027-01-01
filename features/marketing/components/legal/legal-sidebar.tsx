"use client";

import { Card } from "@szum-tech/design-system";

import { MailIcon } from "lucide-react";
import type * as React from "react";

export type LegalSidebarSection = {
  id: string;
  number: number;
  title: string;
  icon: React.ReactNode;
};

type LegalSidebarProps = {
  sections: ReadonlyArray<LegalSidebarSection>;
  helpEmail?: string;
};

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function LegalSidebar({ sections, helpEmail }: LegalSidebarProps) {
  return (
    <aside className="hidden w-64 shrink-0 lg:block">
      <div className="sticky top-24">
        <p className="text-body-sm text-muted-foreground mb-3 uppercase">Spis treści</p>
        <nav>
          <ul className="space-y-1">
            {sections.map((section) => (
              <li key={section.id}>
                <button
                  className="text-body-sm text-muted-foreground hover:text-foreground flex w-full items-center gap-2 rounded px-2 py-1.5 text-left transition-colors"
                  onClick={() => scrollToSection(section.id)}
                  type="button"
                >
                  <span aria-hidden className="text-primary shrink-0">
                    {section.icon}
                  </span>
                  <span>
                    §{section.number}. {section.title}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        {helpEmail ? (
          <Card className="mt-6 p-4">
            <p className="text-body-sm text-muted-foreground mb-2">Masz pytania?</p>
            <a
              className="text-body-sm text-primary flex items-center gap-2 hover:underline"
              href={`mailto:${helpEmail}`}
            >
              <MailIcon aria-hidden className="size-4 shrink-0" />
              {helpEmail}
            </a>
          </Card>
        ) : null}
      </div>
    </aside>
  );
}
