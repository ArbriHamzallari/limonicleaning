import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SplitHeading } from "@/components/SplitHeading";
import { business } from "@/lib/business";
import { findByToken } from "@/lib/list/subscribers";
import { leaveList } from "./actions";

export const metadata: Metadata = { title: "Çregjistrimi", robots: { index: false, follow: false } };

/** Linked in every list email. Opening it changes nothing (mail scanners open links); the button does. */
export default async function UnsubscribePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ gabim?: string }>;
}) {
  const { token } = await params;
  const row = await findByToken(token);
  if (!row) notFound();
  const failed = (await searchParams).gabim !== undefined;

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-20 md:py-28">
      {row.unsubscribed ? (
        <div role="status">
          <SplitHeading as="h1" light="U çregjistruat." bold="Nuk ju shkruajmë më." />
          <p className="mt-6 text-lg">
            Kjo vlen për listën dhe për këshillat e ofertat me email. Nëse na keni kërkuar pastrim, për atë kërkesë ju përgjigjemi si zakonisht.
          </p>
        </div>
      ) : (
        <>
          <SplitHeading as="h1" light="Nuk doni më" bold="email nga ne?" />
          <p className="mt-6 text-lg">Shtypni butonin dhe nuk ju dërgojmë më këshilla dhe oferta.</p>
          {failed && (
            <p role="alert" className="mt-6 border-2 border-ink p-4 text-lg font-semibold">
              Nuk funksionoi. Provoni përsëri ose na shkruani në {business.email}.
            </p>
          )}
          <form action={leaveList} className="mt-8">
            <input type="hidden" name="token" value={token} />
            <button className="inline-flex min-h-16 items-center justify-center bg-lemon px-8 text-lg font-semibold text-ink">Çregjistrohem</button>
          </form>
        </>
      )}
    </section>
  );
}
