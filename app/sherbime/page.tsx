import Image from "next/image";
import Link from "next/link";
import { Closing } from "@/components/home/Closing";
import { PageHero, HeroJumpLinks } from "@/components/PageHero";
import { PageBand, PageBlock } from "@/components/PageParts";
import { TextLink } from "@/components/TextLink";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { offerCtaLabel } from "@/lib/nav";
import { cardImage, getService, type ServiceSlug } from "@/lib/services";
import { businessPath, serviceGroups, serviceIndex } from "@/lib/service-index";
import { proofPairs } from "@/lib/proof";
import { DEEP_CLEAN_RATE_LEK } from "@/lib/quote";

const breadcrumbItems = [
  { name: "Kryefaqja", path: "/" },
  { name: "Shërbimet", path: "/sherbime" },
];

export const metadata = pageMetadata({
  title: "Shërbime pastrimi në Tiranë",
  description:
    "Shërbime pastrimi në Tiranë për apartamente, shtëpi, zyra, vila, Airbnb, hotele dhe pas ndërtimit. Gjeni cili pastrim ju duhet dhe kërkoni ofertën tuaj.",
  path: "/sherbime",
});

const groups = serviceGroups.map((g) =>
  g.title === "Për biznesin" ? { ...g, link: { href: businessPath, label: "Pastrimi për biznese" } } : g,
) as { title: string; slugs: ServiceSlug[]; link?: { href: string; label: string } }[];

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
  { label: "Divani dhe dyshekët", regular: "Nuk përfshihen", deep: "Shërbim shtesë" },
  {
    label: "Çmimi",
    regular: "Pas vlerësimit",
    deep: `Apartamente, shtëpi dhe vila: nga ${DEEP_CLEAN_RATE_LEK} lekë të reja/m², çmim fillestar`,
  },
];

const types = [
  { key: "regular", title: "Pastrim i rregullt" },
  { key: "deep", title: "Pastrim me themel" },
] as const;

export default function SherbimePage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <PageHero
        breadcrumbs={breadcrumbItems}
        title="Shërbime pastrimi në Tiranë"
        intro="Shtëpi, zyra, pallate, vila dhe hotele. Zgjidhni shërbimin që ju nevojitet."
      >
        <HeroJumpLinks
          label="Grupet e shërbimeve"
          links={groups.map((group, i) => ({ href: `#grupi-${i + 1}`, label: group.title }))}
        />
      </PageHero>

      <PageBand tone="white" id="cili-ju-duhet" title="Cili pastrim ju duhet?" titleId="cili-titulli">
        <ul className="mt-10 border-t-2 border-ink">
          {situations.map((item) => (
            <li key={item.slug} className="border-b border-line">
              <Link
                href={serviceIndex[item.slug].path}
                className="group grid min-h-12 gap-x-10 gap-y-1 py-5 min-[820px]:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] min-[820px]:items-baseline"
              >
                <span className="text-xl text-pretty">{item.text}</span>
                <span className="text-xl font-extrabold underline decoration-1 underline-offset-[6px] group-hover:decoration-2">
                  {serviceIndex[item.slug].navLabel}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </PageBand>

      <PageBand
        tone="black"
        id="rregullt-apo-me-themel"
        title="Pastrim i rregullt apo me themel?"
        titleId="rregullt-titulli"
      >
        {/* Phones: one card per type, so neither column hides behind a sideways scroll. */}
        <div className="mt-10 grid gap-12 md:hidden">
          {types.map((type) => (
            <div key={type.key} className="border-t-2 border-current pt-5">
              <h3 className="text-2xl leading-tight font-extrabold">{type.title}</h3>
              <dl className="mt-2">
                {comparison.map((row) => (
                  <div key={row.label} className="border-b border-line py-4">
                    <dt className="font-extrabold">{row.label}</dt>
                    <dd className="mt-1">{row[type.key]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <table className="mt-12 hidden w-full border-collapse text-left align-top md:table">
          <thead>
            <tr className="border-b-2 border-current">
              <td className="w-1/5" />
              {types.map((type) => (
                <th key={type.key} scope="col" className="w-2/5 py-5 pr-8 text-2xl font-extrabold">
                  {type.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparison.map((row) => (
              <tr key={row.label} className="border-b border-line align-top">
                <th scope="row" className="py-5 pr-8 font-extrabold">
                  {row.label}
                </th>
                <td className="py-5 pr-8">{row.regular}</td>
                <td className="py-5 pr-8">{row.deep}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-8 flex flex-wrap gap-x-8">
          <TextLink href={serviceIndex.apartamente.path}>Pastrim i rregullt</TextLink>
          <TextLink href={serviceIndex["me-themel"].path}>Pastrim me themel</TextLink>
        </div>
      </PageBand>

      <PageBand tone="white" title="Të gjitha shërbimet" titleId="sherbimet-titulli">
        <div className="mt-12 grid gap-[clamp(56px,6vw,96px)]">
          {groups.map((group, i) => (
            <PageBlock
              key={group.title}
              id={`grupi-${i + 1}`}
              title={group.title}
              wide={
                <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {group.slugs.map(getService).map((service) => {
                    // The office has no single photo of its own, only the before and after pair.
                    const image = cardImage(service) ?? proofPairs.find((pair) => pair.service === service.slug)?.after;
                    return (
                      <li key={service.path}>
                        <Link href={service.path} className="group flex h-full flex-col">
                          {image && (
                            <span className="relative mb-5 block aspect-4/3">
                              <Image
                                src={image.src}
                                alt={image.alt}
                                fill
                                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                                className="object-cover"
                              />
                            </span>
                          )}
                          <h4 className="text-2xl leading-tight font-extrabold underline decoration-1 underline-offset-[6px] group-hover:decoration-2">
                            {service.navLabel}
                          </h4>
                          <p className="mt-2 text-pretty">{service.summary}</p>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              }
            >
              {group.link && <TextLink href={group.link.href}>{group.link.label}</TextLink>}
            </PageBlock>
          ))}
        </div>
      </PageBand>

      <Closing
        text="Nuk e dini cili ju duhet? Na tregoni për pronën dhe ju sugjerojmë ne."
        label={offerCtaLabel}
        placement="sherbime_closing"
      />
    </>
  );
}
