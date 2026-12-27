"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";
import type { PageKey } from "@/lib/service-index";

/** A plain link that counts as a quote button: the same quote_cta_click event, for links that are not buttons. */
export function TrackedLink({
  href,
  service,
  placement,
  className,
  children,
}: {
  href: string;
  service: PageKey;
  placement: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={className} onClick={() => trackEvent("quote_cta_click", { service, placement })}>
      {children}
    </Link>
  );
}
