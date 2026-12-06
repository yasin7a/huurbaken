import { getTranslations, setRequestLocale } from "next-intl/server";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { PropertyTypesList } from "@/components/sections/PropertyTypes";
import { Eyebrow } from "@/components/ui/Eyebrow";
import type { Locale } from "@/i18n/routing";
import { IMAGES } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/what-we-buy">) {
  const { locale } = await params;
  return pageMetadata(locale as Locale, "whatWeBuy", "/what-we-buy");
}

export default async function WhatWeBuyPage({ params }: PageProps<"/[locale]/what-we-buy">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations("whatWeBuy");
  const criteria = t.raw("criteria") as { label: string; value: string }[];
  const notFor = t.raw("notFor") as string[];

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} image={{ src: IMAGES.riverRow.src, alt: IMAGES.riverRow.alt[locale] }} />

      <section className="shell pb-8">
        <h2 className="sr-only">{t("typesTitle")}</h2>
        <PropertyTypesList />
      </section>

      <section className="shell grid gap-14 py-20 lg:grid-cols-12 lg:gap-8 lg:py-28">
        <div className="lg:col-span-7">
          <Eyebrow as="h2">{t("criteriaTitle")}</Eyebrow>
          <dl className="mt-10 grid gap-x-10 sm:grid-cols-2">
            {criteria.map((c) => (
              <div key={c.label} className="border-t border-line py-6">
                <dt className="font-display text-2xl text-ink">{c.label}</dt>
                <dd className="mt-2 leading-relaxed text-ink/80">{c.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className="self-start bg-sand p-8 lg:col-span-4 lg:col-start-9 lg:p-10">
          <h2 className="text-3xl">{t("notForTitle")}</h2>
          <ul className="mt-6 space-y-4">
            {notFor.map((item) => (
              <li key={item} className="flex gap-4 leading-snug text-ink/80">
                <span aria-hidden="true" className="mt-0.5 font-display text-lg leading-none text-beacon-ink">
                  ×
                </span>
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-8 border-t border-line pt-6 text-[0.9375rem] leading-relaxed text-ink/80 italic">{t("notForNote")}</p>
        </aside>
      </section>

      <CtaBand />
    </>
  );
}
