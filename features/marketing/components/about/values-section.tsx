import { Card, CardDescription, CardHeader, CardTitle } from "@szum-tech/design-system";

import { Clock, Eye, Heart, Wrench } from "lucide-react";
import type * as React from "react";

const VALUES = [
  {
    description: "Tworzymy narzędzia, których obsługa jest intuicyjna i nie wymaga szkolenia.",
    icon: <Wrench className="size-6" />,
    name: "Prostota"
  },
  {
    description: "Szanujemy Twój czas. Każda funkcja ma go oszczędzać, a nie marnować.",
    icon: <Clock className="size-6" />,
    name: "Szacunek do czasu"
  },
  {
    description: "Jasne zasady i przejrzysty proces to fundament zaufania naszych klientów.",
    icon: <Eye className="size-6" />,
    name: "Transparentność"
  },
  {
    description: "Sami jesteśmy twórcami. Rozumiemy radość z dobrze wykonanej pracy.",
    icon: <Heart className="size-6" />,
    name: "Pasja"
  }
] as const;

type ValueCardProps = {
  icon: React.ReactNode;
  name: string;
  description: string;
};

function ValueCard({ icon, name, description }: ValueCardProps) {
  return (
    <Card className="hover:border-primary transition hover:scale-110">
      <CardHeader>
        <div
          aria-hidden="true"
          className="bg-primary/10 text-primary mb-4 flex size-12 items-center justify-center rounded"
        >
          {icon}
        </div>
        <CardTitle>{name}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
    </Card>
  );
}

export function ValuesSection() {
  return (
    <section className="container py-24">
      <div className="mb-16 text-center">
        <h2 className="text-display-sm">Nasze Wartości</h2>
      </div>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {VALUES.map((value) => (
          <ValueCard key={value.name} {...value} />
        ))}
      </div>
    </section>
  );
}
