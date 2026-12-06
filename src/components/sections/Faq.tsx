import { getTranslations } from "next-intl/server";

export type FaqItem = { q: string; a: string };

export async function getFaqItems() {
  const t = await getTranslations("faq");
  return t.raw("items") as FaqItem[];
}

export async function FaqList({ limit }: { limit?: number }) {
  const items = (await getFaqItems()).slice(0, limit);

  return (
    <div className="border-t border-line">
      {items.map((item, i) => (
        <details key={item.q} className="group border-b border-line" open={i === 0}>
          <summary className="flex cursor-pointer items-start justify-between gap-6 py-6 text-left">
            <h3 className="font-display text-[1.375rem] leading-snug text-ink sm:text-2xl">{item.q}</h3>
            <span
              aria-hidden="true"
              className="relative mt-2 size-4 shrink-0 before:absolute before:top-1/2 before:left-0 before:h-px before:w-4 before:bg-night after:absolute after:top-0 after:left-1/2 after:h-4 after:w-px after:bg-night after:transition-transform after:duration-300 group-open:after:scale-y-0"
            />
          </summary>
          <p className="max-w-2xl pb-7 leading-relaxed text-ink/80">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export function faqSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}
