import type { Metadata } from "next";
import { gutter } from "@/components/PageParts";
import { SplitHeading } from "@/components/SplitHeading";
import { splitTitle } from "@/lib/split-title";
import { TextLink } from "@/components/TextLink";
import { ContactActions } from "@/components/ContactActions";
import { services } from "@/lib/services";

export const metadata: Metadata = {
  title: "Faqja nuk u gjet",
  robots: { index: false, follow: true },
};

// Replaces Next.js's default English 404 so a wrong or old link still leads somewhere useful.
export default function NotFound() {
  return (
    <section className={`bg-paper ${gutter} pt-6 pb-[clamp(72px,8vw,120px)] text-ink sm:pt-10`}>
      <div className="mx-auto max-w-[1240px]">
        <div className="max-w-2xl">
          <SplitHeading as="h1" {...splitTitle("Kjo faqe nuk ekziston")} className="text-[clamp(42px,4.4vw,68px)]! wrap-break-word" />
          <p className="mt-5 text-xl">
            Gabim 404. Lidhja mund të jetë e vjetër ose e shkruar gabim. Ja ku mund të vazhdoni:
          </p>
        </div>

        <ul className="mt-8 grid max-w-3xl border-t border-line sm:grid-cols-2 sm:gap-x-10">
          <li className="border-b border-line">
            <TextLink href="/">
              Kryefaqja
            </TextLink>
          </li>
          {services.map((s) => (
            <li key={s.slug} className="border-b border-line">
              <TextLink href={s.path}>
                {s.navLabel}
              </TextLink>
            </li>
          ))}
          <li className="border-b border-line">
            <TextLink href="/puna-jone">
              Puna jonë
            </TextLink>
          </li>
        </ul>

        <div className="mt-12">
          <p className="mb-4 text-lg font-semibold">Po kërkonit një ofertë?</p>
          <ContactActions placement="not_found" />
        </div>
      </div>
    </section>
  );
}
