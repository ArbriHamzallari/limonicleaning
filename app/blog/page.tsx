import Link from "next/link";
import { gutter } from "@/components/PageParts";
import { SplitHeading } from "@/components/SplitHeading";
import { splitTitle } from "@/lib/split-title";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactActions } from "@/components/ContactActions";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { blogPosts } from "@/lib/blog";

const breadcrumbItems = [
  { name: "Kryefaqja", path: "/" },
  { name: "Blog", path: "/blog" },
];

// Noindex and out of the sitemap/nav until the first real article exists (prompt 03, D5).
export const metadata = pageMetadata({
  title: "Blog",
  description: "Këshilla për pastrimin e shtëpisë, të zyrës dhe të pronave Airbnb nga ekipi i Limoni Cleaning.",
  path: "/blog",
  noindex: blogPosts.length === 0,
});

export default function BlogIndexPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <section className={`bg-paper ${gutter} pt-6 pb-[clamp(72px,8vw,120px)] text-ink sm:pt-10`}>
        <div className="mx-auto max-w-[1240px]">
          <Breadcrumbs items={breadcrumbItems} />
          <SplitHeading as="h1" {...splitTitle("Blog")} className="text-[clamp(42px,4.4vw,68px)]! wrap-break-word" />

          {blogPosts.length === 0 ? (
            <div className="mt-8 max-w-2xl">
              <p className="text-xl">
                Ende nuk kemi publikuar artikuj. Nëse keni një pyetje për pastrimin, na shkruani.
              </p>
              <ContactActions placement="blog_empty" className="mt-8" />
            </div>
          ) : (
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {blogPosts.map((post) => (
                <li key={post.slug} className="border border-line p-6">
                  <h2 className="text-xl font-extrabold">
                    <Link href={`/blog/${post.slug}`} className="underline decoration-1 underline-offset-[6px] hover:decoration-2">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="mt-2">{post.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
