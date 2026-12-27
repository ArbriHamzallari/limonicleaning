import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { gutter } from "@/components/PageParts";
import { SplitHeading } from "@/components/SplitHeading";
import { splitTitle } from "@/lib/split-title";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactActions } from "@/components/ContactActions";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { blogPosts, getBlogPostBySlug } from "@/lib/blog";

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return {};
  return pageMetadata({ title: post.title, description: post.description, path: `/blog/${post.slug}` });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const breadcrumbItems = [
    { name: "Kryefaqja", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` },
  ];

  const publishedDate = new Intl.DateTimeFormat("sq-AL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(post.publishedAt));

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <section className={`bg-paper ${gutter} pt-6 pb-[clamp(72px,8vw,120px)] text-ink sm:pt-10`}>
        <div className="mx-auto max-w-[1240px]">
          <article className="mx-auto max-w-3xl">
            <Breadcrumbs items={breadcrumbItems} />
            <p>
              <time dateTime={post.publishedAt}>{publishedDate}</time>
            </p>
            <SplitHeading as="h1" {...splitTitle(post.title)} className="text-[clamp(42px,4.4vw,68px)]! wrap-break-word" />
            <div className="mt-8">
              {post.content.split("\n\n").map((paragraph, i) => (
                <p key={i} className="mb-4">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-12 border-t border-line pt-8">
              <ContactActions placement="blog_post" />
              <Link href="/blog" className="mt-6 inline-flex min-h-12 items-center font-medium underline underline-offset-4">
                Të gjithë artikujt
              </Link>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
