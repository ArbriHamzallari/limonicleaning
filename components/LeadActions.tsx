import { QuoteButton } from "./QuoteButton";
import { WhatsAppButton } from "./WhatsAppButton";
import { offerCtaLabel, offerHrefFor } from "@/lib/nav";
import type { PageKey } from "@/lib/service-index";

// Hero buttons: the booking button jumps to the page's booking section (#rezervo) and falls back
// to /kerko-oferte with the service preselected; WhatsApp sits beside it.
export function LeadActions({
  service,
  placement,
  label = offerCtaLabel,
  className = "",
}: {
  service?: PageKey;
  placement: string;
  label?: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap ${className}`}>
      <QuoteButton href={offerHrefFor(service)} service={service} placement={placement} jump className="sm:whitespace-nowrap">
        {label}
      </QuoteButton>
      <WhatsAppButton service={service} placement={placement} variant="outline" size="lg" className="sm:whitespace-nowrap">
        WhatsApp
      </WhatsAppButton>
    </div>
  );
}
