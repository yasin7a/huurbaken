import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { ProcessDetailed } from "@/components/sections/ProcessSteps";
import { Eyebrow } from "@/components/ui/Eyebrow";
import type { Locale } from "@/i18n/routing";
import { IMAGES } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";
import { pad } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/how-it-works">) {
  const { locale } = await params;
  return pageMetadata(locale as Locale, "howItWorks", "/how-it-works");
}

export default async function HowItWorksPage({ params }: PageProps<"/[locale]/how-it-works">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations("howItWorks");
  const documents = t.raw("documents") as { name: string; local: string; note: string }[];
  const costs = t.raw("costs") as { item: string; who: string }[];

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />

      <section className="shell pb-20 lg:pb-28">
        <h2 className="sr-only">{t("eyebrow")}</h2>
        <ProcessDetailed />
      </section>

      {/* Documents */}
      <section className="bg-sand/70">
        <div className="shell py-20 lg:py-28">
          <div className="grid gap-6 lg:grid-cols-12">
            <h2 className="display-md lg:col-span-6">{t("documentsTitle")}</h2>
            <p className="max-w-md text-lg text-ink/80 lg:col-span-4 lg:col-start-9 lg:self-end">{t("documentsIntro")}</p>
          </div>
          <ul className="mt-12 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {documents.map((d, i) => (
              <li key={d.name} className="bg-paper p-7 lg:p-8">
                <p className="eyebrow text-beacon-ink">{pad(i + 1)}</p>
                <h3 className="mt-4 text-2xl leading-tight">{d.name}</h3>
                <p className="mt-1 font-display text-ink/75 italic">{d.local}</p>
                <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink/75">{d.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Costs + tenants */}
      <section className="shell grid gap-16 py-20 lg:grid-cols-12 lg:gap-8 lg:py-28">
        <div className="lg:col-span-6">
          <Eyebrow as="h2">{t("costsTitle")}</Eyebrow>
          <table className="mt-8 w-full border-collapse text-left">
            <caption className="sr-only">{t("costsTitle")}</caption>
            <tbody>
              {costs.map((c) => (
                <tr key={c.item} className="border-t border-line last:border-b">
                  <th scope="row" className="py-5 pr-6 align-top font-normal text-ink/85">
                    {c.item}
                  </th>
                  <td className={`py-5 text-right align-top font-display text-xl ${c.who === "Huurbaken" ? "text-beacon-ink" : "text-ink"}`}>{c.who}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <div className="relative aspect-[16/10] overflow-hidden">
            <Image src={IMAGES.emptyRoom.src} alt={IMAGES.emptyRoom.alt[locale]} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
          </div>
          <h2 className="mt-8 text-[2.25rem] leading-tight">{t("tenantsTitle")}</h2>
          <p className="mt-4 text-lg leading-relaxed text-ink/80">{t("tenantsBody")}</p>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
