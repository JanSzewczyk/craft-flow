import { Card } from "@szum-tech/design-system";
import { FingerprintIcon, MailIcon, MapPinIcon } from "lucide-react";

export type PrivacyAdminCardProps = {
  companyName: string;
  address: string;
  nip: string;
  email: string;
};

export function PrivacyAdminCard({ companyName, address, nip, email }: PrivacyAdminCardProps) {
  return (
    <Card className="p-6">
      <p className="text-primary mb-2 text-xs font-bold tracking-wider uppercase">Administrator Danych</p>
      <h3 className="text-heading-h3 text-foreground mb-3">{companyName}</h3>
      <div className="space-y-1">
        <div className="text-body-sm text-muted-foreground flex items-center gap-2">
          <MapPinIcon aria-hidden className="size-4 shrink-0" />
          <span>{address}</span>
        </div>
        <div className="text-body-sm text-muted-foreground flex items-center gap-2">
          <FingerprintIcon aria-hidden className="size-4 shrink-0" />
          <span>NIP: {nip}</span>
        </div>
        <div className="text-body-sm text-muted-foreground flex items-center gap-2">
          <MailIcon aria-hidden className="size-4 shrink-0" />
          <a className="text-primary underline-offset-4 hover:underline" href={`mailto:${email}`}>
            {email}
          </a>
        </div>
      </div>
    </Card>
  );
}
