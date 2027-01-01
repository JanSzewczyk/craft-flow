import {
  Card,
  CardContent,
  Item,
  ItemContent,
  ItemDescription,
  ItemHeader,
  ItemMedia,
  ItemTitle,
  Separator
} from "@szum-tech/design-system";
import { BriefcaseIcon, FolderCheckIcon, FolderIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";
import type { ClientContractorListItem } from "~/features/projects/types/contractor";

type ContractorDetailsContentProps = {
  contractor: ClientContractorListItem;
};

export function ContractorDetailsContent({ contractor }: ContractorDetailsContentProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Dane kontaktowe</p>

        <Item size="sm" variant="muted">
          <ItemMedia>
            <BriefcaseIcon aria-hidden="true" className="size-4" />
          </ItemMedia>
          <ItemContent>
            <ItemHeader>
              <ItemTitle>Branża</ItemTitle>
            </ItemHeader>
            <ItemDescription>{contractor.industry}</ItemDescription>
          </ItemContent>
        </Item>

        <Item size="sm" variant="muted">
          <ItemMedia>
            <MailIcon aria-hidden="true" className="size-4" />
          </ItemMedia>
          <ItemContent>
            <ItemHeader>
              <ItemTitle>E-mail</ItemTitle>
            </ItemHeader>
            <ItemDescription>
              <a className="hover:underline" href={`mailto:${contractor.email}`}>
                {contractor.email}
              </a>
            </ItemDescription>
          </ItemContent>
        </Item>

        {contractor.phone ? (
          <Item size="sm" variant="muted">
            <ItemMedia>
              <PhoneIcon aria-hidden="true" className="size-4" />
            </ItemMedia>
            <ItemContent>
              <ItemHeader>
                <ItemTitle>Telefon</ItemTitle>
              </ItemHeader>
              <ItemDescription>
                <a className="hover:underline" href={`tel:${contractor.phone}`}>
                  {contractor.phone}
                </a>
              </ItemDescription>
            </ItemContent>
          </Item>
        ) : null}

        {contractor.address ? (
          <Item size="sm" variant="muted">
            <ItemMedia>
              <MapPinIcon aria-hidden="true" className="size-4" />
            </ItemMedia>
            <ItemContent>
              <ItemHeader>
                <ItemTitle>Adres</ItemTitle>
              </ItemHeader>
              <ItemDescription>
                <span className="block">{contractor.address.street}</span>
                <span className="block">
                  {contractor.address.postalCode} {contractor.address.city}
                </span>
                <span className="block">{contractor.address.country}</span>
                {contractor.address.additionalInfo ? (
                  <span className="block">{contractor.address.additionalInfo}</span>
                ) : null}
              </ItemDescription>
            </ItemContent>
          </Item>
        ) : null}
      </div>

      <Separator />

      <div className="space-y-3">
        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Projekty</p>
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <FolderIcon aria-hidden="true" className="text-primary size-4" />
                <span className="text-muted-foreground text-xs">Aktywne</span>
              </div>
              <p className="mt-1 text-2xl font-semibold">{contractor.activeProjectCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <FolderCheckIcon aria-hidden="true" className="text-muted-foreground size-4" />
                <span className="text-muted-foreground text-xs">Łącznie</span>
              </div>
              <p className="mt-1 text-2xl font-semibold">{contractor.projectCount}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
