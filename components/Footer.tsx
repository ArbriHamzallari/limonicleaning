import Link from "next/link";
import { Logo } from "./Logo";
import { PhoneButton } from "./PhoneButton";
import { WhatsAppButton } from "./WhatsAppButton";
import { InstallShortcut } from "./InstallShortcut";
import { business, socialLinks } from "@/lib/business";
import { serviceAreaLine } from "@/lib/content";
import { footerServiceLinks, footerCompanyLinks, footerLegalLinks } from "@/lib/nav";

const linkClasses = "inline-flex min-h-12 items-center py-1.5 leading-snug text-text-muted hover:text-primary";
const headingClasses = "text-lg font-bold text-text";

function LinkColumn({ title, links }: { title: string; links: readonly { label: string; href: string }[] }) {
  return (
    <div>
      <h2 className={headingClasses}>{title}</h2>
      <ul className="mt-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClasses}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Light footer in the reference layout: where we work and how to reach us first, then the link
// columns, then logo, social links and copyright. No street address until Arbri provides one.
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-bg text-text print:hidden">
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div className="space-y-8">
            <div>
              <h2 className={headingClasses}>Ku punojmë</h2>
              <p className="mt-2 max-w-[34ch] text-text-muted">{serviceAreaLine}</p>
              <a href={business.googleMapsUrl} target="_blank" rel="noopener noreferrer" className={linkClasses}>
                Na gjeni në Google Maps
              </a>
            </div>
            <div>
              <h2 className={headingClasses}>Kontakt</h2>
              <ul className="mt-2">
                <li>
                  <PhoneButton
                    placement="footer"
                    variant="link"
                    showIcon={false}
                    className="text-text! no-underline! hover:text-primary!"
                  />
                </li>
                <li>
                  <WhatsAppButton placement="footer" variant="link" className="text-text-muted! no-underline! hover:text-primary!">
                    WhatsApp
                  </WhatsAppButton>
                </li>
                {business.email && (
                  <li>
                    <a href={`mailto:${business.email}`} className={linkClasses}>
                      {business.email}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <LinkColumn title="Shërbimet" links={footerServiceLinks} />
          <LinkColumn title="Kompania" links={footerCompanyLinks} />
          <div>
            <LinkColumn title="Informacion ligjor" links={footerLegalLinks} />
            <InstallShortcut placement="footer" className="mt-6 lg:hidden" />
          </div>
        </div>

        <div className="mt-12 grid items-center gap-4 border-t border-border pt-6 sm:grid-cols-3">
          <Link href="/" className="inline-flex min-h-12 items-center justify-self-start" aria-label="Limoni Cleaning, kryefaqja">
            <Logo />
          </Link>
          <p className="text-sm text-text-muted sm:text-center">
            © {year} {business.name}. Të gjitha të drejtat e rezervuara.
          </p>
          {socialLinks.length > 0 && (
            <ul className="flex gap-6 sm:justify-self-end">
              {socialLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer" className={`${linkClasses} font-semibold`}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
