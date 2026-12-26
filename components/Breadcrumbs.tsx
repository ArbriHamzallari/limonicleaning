import Link from "next/link";

interface BreadcrumbsProps {
  items: { name: string; path: string }[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Shtegu i faqes" className="mb-4 text-base">
      <ol className="flex flex-wrap items-center gap-x-2">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            // The separator trails each item, so a wrapped line never starts with "/".
            <li key={item.path} className="flex items-center gap-x-2">
              {isLast ? (
                <span aria-current="page" className="font-medium">
                  {item.name}
                </span>
              ) : (
                <Link href={item.path} className="inline-flex min-h-12 items-center underline-offset-4 hover:underline">
                  {item.name}
                </Link>
              )}
              {!isLast && (
                <span aria-hidden>
                  /
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
