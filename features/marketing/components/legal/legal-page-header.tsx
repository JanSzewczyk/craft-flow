import { Badge, Button } from "@szum-tech/design-system";
import { CalendarIcon, DownloadIcon } from "lucide-react";

type LegalPageHeaderProps = {
  title: string;
  lastUpdated: string;
  downloadHref?: string;
};

export function LegalPageHeader({ title, lastUpdated, downloadHref }: LegalPageHeaderProps) {
  return (
    <div className="mb-8">
      <h1 className="text-display-sm font-poppins text-foreground mb-4">{title}</h1>
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant="secondary">
          <CalendarIcon aria-hidden className="size-3.5" />
          {lastUpdated}
        </Badge>
        {downloadHref ? (
          <Button asChild size="sm" variant="outline">
            <a download href={downloadHref}>
              <DownloadIcon aria-hidden className="size-4" />
              Pobierz PDF
            </a>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
