import Link from "next/link";
import { AUTH_FOOTER_LINKS } from "~/features/auth/constants/auth-constants";

export function AuthFooter() {
  return (
    <footer className="text-small flex gap-4">
      {AUTH_FOOTER_LINKS.map((link) => (
        <Link className="hover:text-foreground transition-colors" href={link.href} key={link.href}>
          {link.label}
        </Link>
      ))}
    </footer>
  );
}
