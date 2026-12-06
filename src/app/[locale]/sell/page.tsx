import { getTranslations, setRequestLocale } from "next-intl/server";
import { LeadForm } from "@/components/forms/LeadForm";
import { Eyebrow } from "@/components/ui/Eyebrow";
import type { Locale } from "@/i18n/routing";
import { PROPERTY_TYPES, type PropertyType } from "@/lib/lead-schema";
import { pageMetadata } from "@/lib/seo";
import { CONTACT } from "@/lib/site";
import { pad } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/sell">) {
  const { locale } = await params;
  return pageMetadata(locale as Locale, "sell", "/sell");
}

export default async function SellPage({ params, searchParams }: PageProps<"/[locale]/sell">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const { type } = await searchParams;
  const initialType = PROPERTY_TYPES.includes(type as PropertyType) ? (type as PropertyType) : undefined;

  const t = await getTranslations("sell");
  const tf = await getTranslations("footer");
  const after = t.raw("after") as string[];

  return (
    <section className="shell pt-10 pb-24 lg:pt-16 lg:pb-32">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <h1 className="display-lg mt-6">{t("title")}</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/80">{t("lead")}</p>
          <div className="mt-10 lg:mt-12">
            <LeadForm initialType={initialType} />
          </div>
        </div>

        <aside className="lg:col-span-4 lg:col-start-9 lg:pt-44">
          <div className="lg:sticky lg:top-32">
            <h2 className="text-[1.75rem]">{t("afterTitle")}</h2>
            <ol className="mt-6 border-t border-line">
              {after.map((line, i) => (
                <li key={line} className="grid grid-cols-[2.5rem_1fr] border-b border-line py-5">
                  <span className="font-display text-lg text-beacon-ink italic">{pad(i + 1)}</span>
                  <span className="leading-relaxed text-ink/80">{line}</span>
                </li>
              ))}
            </ol>

            <div className="mt-10 bg-night p-8 text-paper">
              <p className="eyebrow text-paper/60">{t("directTitle")}</p>
              <p className="mt-5 flex flex-col gap-2 font-display text-xl">
                <a href={CONTACT.phoneHref} className="hover:text-ember">
                  {CONTACT.phone}
                </a>
                <a href={`mailto:${CONTACT.email}`} className="hover:text-ember">
                  {CONTACT.email}
                </a>
              </p>
              <p className="mt-4 text-sm text-paper/60">{tf("hours")}</p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
