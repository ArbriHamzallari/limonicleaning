import type { ComponentType } from "react";
import { Section } from "@/components/Section";
import { PageHero, HeroJumpLinks } from "@/components/PageHero";
import { Eyebrow } from "@/components/Eyebrow";
import { IconTile } from "@/components/IconTile";
import { FeatureCard } from "@/components/FeatureCard";
import {
  BedIcon,
  BuildingIcon,
  HammerIcon,
  HomeIcon,
  KeyIcon,
  SofaIcon,
  SparkleIcon,
  UsersIcon,
} from "@/components/icons";
import { BookingSection } from "@/components/booking/BookingSection";
import { TextLink } from "@/components/TextLink";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { cardImage, getService, type ServiceSlug } from "@/lib/services";
import { businessPath, serviceGroups, serviceIndex } from "@/lib/service-index";
import { DEEP_CLEAN_RATE_LEK } from "@/lib/quote";

const breadcrumbItems = [
  { name: "Kryefaqja", path: "/" },
  { name: "Shërbimet", path: "/sherbime" },
];

export const metadata = pageMetadata({
  title: "Shërbime pastrimi në Tiranë",
  description:
    "Shërbime pastrimi në Tiranë për apartamente, shtëpi, zyra, vila, Airbnb, hotele dhe pas ndërtimit. Gjeni cili pastrim ju duhet dhe rezervoni datën.",
  path: "/sherbime",
});

const groups = serviceGroups.map((g) =>
  g.title === "Për biznesin" ? { ...g, link: { href: businessPath, label: "Pastrimi për biznese" } } : g,
) as { title: string; slugs: ServiceSlug[]; link?: { href: string; label: string } }[];

const h2 = "mt-5 text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-[2.5rem]";

const serviceIcon: Record<ServiceSlug, ComponentType<{ className?: string }>> = {
  apartamente: HomeIcon,
  vila: HomeIcon,
  divane: SofaIcon,
  zyra: BuildingIcon,
  airbnb: KeyIcon,
  hotele: BedIcon,
  ambiente: UsersIcon,
  "me-themel": SparkleIcon,
  "pas-ndertimit": HammerIcon,
};

// The visitor's situation in their own words, and the service it points to.
const situations: { text: string; slug: ServiceSlug }[] = [
  { text: "Dua që shtëpia të mbahet e pastër çdo javë ose çdo dy javë", slug: "apartamente" },
  { text: "Shtëpia nuk është pastruar mirë prej kohësh, ose po hyj në një banesë", slug: "me-themel" },
  { text: "Sapo mbaruan punimet në shtëpi ose në zyrë", slug: "pas-ndertimit" },
  { text: "Kam divan, kolltuqe ose dyshekë me njolla", slug: "divane" },
  { text: "Kam një apartament me qira ditore", slug: "airbnb" },
  { text: "Kam zyrë ose dyqan", slug: "zyra" },
  { text: "Administroj një pallat ose kompleks", slug: "ambiente" },
  { text: "Kam hotel ose apart-hotel", slug: "hotele" },
];

// The two services people confuse most, side by side.
const comparison: { label: string; regular: string; deep: string }[] = [
  { label: "Sa shpesh", regular: "Çdo javë, çdo dy javë ose një herë", deep: "Një ose dy herë në vit, ose para se të hyni në një banesë" },
  {
    label: "Çfarë përfshin",
    regular: "Pluhuri, sipërfaqet, pasqyrat, dyshemetë, kuzhina dhe banja",
    deep: "Gjithçka nga pastrimi i rregullt, plus brenda dollapëve, frigoriferi, furra, dyert, kornizat dhe bazamentet",
  },
  { label: "Divani dhe dyshekët", regular: "Nuk përfshihen", deep: "Përfshihen në apartamente" },
  {
    label: "Çmimi",
    regular: "Pas vlerësimit",
    deep: `Apartamente: nga ${DEEP_CLEAN_RATE_LEK} lekë të reja/m², vlerësim orientues`,
  },
];

export default function SherbimePage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <PageHero
        breadcrumbs={breadcrumbItems}
        eyebrow="Shërbimet"
        title="Shërbime pastrimi në Tiranë"
        intro="Shtëpi, zyra, pallate, vila dhe hotele. Zgjidhni shërbimin që ju nevojitet."
      >
        <HeroJumpLinks
          label="Grupet e shërbimeve"
          links={groups.map((group, i) => ({ href: `#grupi-${i + 1}`, label: group.title }))}
        />
      </PageHero>

      <Section tone="muted" id="cili-ju-duhet">
        <div className="text-center">
          <Eyebrow className="bg-bg!">Si të zgjidhni</Eyebrow>
          <h2 className={h2}>Cili pastrim ju duhet?</h2>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {situations.map((item) => (
            <li key={item.text}>
              <a
                href={serviceIndex[item.slug].path}
                className="group flex h-full flex-col rounded-3xl border border-border bg-bg p-6 transition-shadow duration-300 ease-(--ease-out) hover:shadow-[0_18px_40px_-24px_rgba(15,53,32,0.45)]"
              >
                <IconTile icon={serviceIcon[item.slug]} />
                <span className="mt-5 flex-1 text-lg">{item.text}</span>
                <span className="mt-4 font-semibold text-primary underline decoration-2 underline-offset-4">
                  {serviceIndex[item.slug].navLabel}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="rregullt-apo-me-themel">
        <div className="text-center">
          <Eyebrow>Krahasim</Eyebrow>
          <h2 className={h2}>Pastrim i rregullt apo me themel?</h2>
        </div>
        {/* Phones: one card per type, so neither column hides behind a sideways scroll. */}
        <div className="mt-10 grid gap-4 md:hidden">
          {(
            [
              { title: "Pastrim i rregullt", key: "regular", tone: "bg-bg-muted" },
              { title: "Pastrim me themel", key: "deep", tone: "bg-bg-warm ring-1 ring-accent/30" },
            ] as const
          ).map((col) => (
            <div key={col.key} className={`rounded-3xl p-6 ${col.tone}`}>
              <h3 className="text-xl font-bold">{col.title}</h3>
              <dl className="mt-2 divide-y divide-border">
                {comparison.map((row) => (
                  <div key={row.label} className="py-3">
                    <dt className="font-semibold">{row.label}</dt>
                    <dd className="mt-1 text-text-muted">{row[col.key]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-10 hidden max-w-4xl overflow-hidden rounded-3xl border border-border md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-primary-deep text-white">
                <td className="px-6 py-4" />
                <th scope="col" className="px-6 py-4 text-lg font-bold">
                  Pastrim i rregullt
                </th>
                <th scope="col" className="px-6 py-4 text-lg font-bold">
                  Pastrim me themel
                </th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((row) => (
                <tr key={row.label} className="border-t border-border align-top">
                  <th scope="row" className="bg-bg-muted px-6 py-4 font-semibold">
                    {row.label}
                  </th>
                  <td className="px-6 py-4 text-text-muted">{row.regular}</td>
                  <td className="bg-bg-warm/60 px-6 py-4 text-text-muted">{row.deep}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 flex flex-wrap justify-center gap-x-6">
          <TextLink href={serviceIndex.apartamente.path} className="text-primary">
            Pastrim i rregullt
          </TextLink>
          <TextLink href={serviceIndex["me-themel"].path} className="text-primary">
            Pastrim me themel
          </TextLink>
        </p>
      </Section>

      {groups.map((group, i) => (
        <Section
          key={group.title}
          id={`grupi-${i + 1}`}
          tone={i % 2 === 0 ? "muted" : "default"}
          className="scroll-mt-[var(--header-offset)]"
        >
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <h2 className={`${h2} mt-0!`}>{group.title}</h2>
            {group.link && (
              <TextLink href={group.link.href} className="text-primary">
                {group.link.label}
              </TextLink>
            )}
          </div>
          <ul className={`mt-10 grid gap-5 sm:grid-cols-2 ${group.slugs.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
            {group.slugs.map(getService).map((s) => {
              const img = cardImage(s);
              return (
                <li key={s.slug}>
                  <FeatureCard
                    href={s.path}
                    title={s.navLabel}
                    text={s.summary}
                    src={img?.src}
                    alt={img?.alt}
                    icon={serviceIcon[s.slug]}
                  />
                </li>
              );
            })}
          </ul>
        </Section>
      ))}

      <BookingSection intro={'Nuk e dini cili ju duhet? Zgjidhni "Tjetër" dhe na tregoni për pronën; ju sugjerojmë ne.'} />
    </>
  );
}
