"use client";

import type { ReactNode } from "react";
import { Button } from "./Button";
import { trackEvent } from "@/lib/analytics";
import type { PageKey } from "@/lib/service-index";

/** The quote button (yellow; black on a yellow section), with the quote_cta_click event (page key + placement only). */
export function QuoteButton({
  href,
  service,
  placement,
  variant = "secondary",
  size = "lg",
  className = "",
  children,
}: {
  href: string;
  service?: PageKey;
  placement: string;
  variant?: "secondary" | "onLemon";
  size?: "lg" | "xl";
  className?: string;
  children: ReactNode;
}) {
  return (
    <Button
      href={href}
      variant={variant}
      size={size}
      className={className}
      onClick={() => trackEvent("quote_cta_click", { service: service ?? "pergjithshem", placement })}
    >
      {children}
    </Button>
  );
}
