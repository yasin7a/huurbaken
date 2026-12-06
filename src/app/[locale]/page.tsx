import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FaqList } from "@/components/sections/Faq";
import { HomeHero, type HeroCopy } from "@/components/sections/home/HomeHero";
import { Situations } from "@/components/sections/home/Situations";
import { ProcessTimeline } from "@/components/sections/ProcessSteps";
import { PropertyTypesGrid } from "@/components/sections/PropertyTypes";
import { Arrow } from "@/components/ui/Arrow";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { IMAGES } from "@/lib/images";
import { PROPERTY_TYPES } from "@/lib/lead-schema";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  return pageMetadata(locale as Locale, "home", "/");
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tc = await getTranslations("common");
  const types = await getTranslations("types");

  const hero: HeroCopy = {
    lines: t.raw("hero.lines") as string[],
    sub: t("hero.sub"),
    lead: t("hero.lead"),
    cta: tc("requestOffer"),
    imageNote: t("hero.imageNote"),
    imageNote2: t("hero.imageNote2"),
    detailNote: t("hero.detailNote"),
    wordList: t.raw("hero.wordList") as string[],
    numbers: t.raw("hero.numbers") as HeroCopy["numbers"],
    scroll: t("hero.scroll"),
    legal: t("hero.legal"),
    response: tc("responseTime"),
    imageAlt: t("hero.imageAlt"),
  };

  return (
    <>
      <HomeHero copy={hero} />
      <Situations />

      {/* What we buy */}
      <section className="shell py-20 lg:py-32">
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between lg:mb-16">
          <div>
            <Eyebrow>{t("types.eyebrow")}</Eyebrow>
            <h2 className="display-md mt-6 max-w-2xl">{t("types.title")}</h2>
          </div>
          <ButtonLink href="/what-we-buy" variant="outline">
            {tc("allCriteria")}
          </ButtonLink>
        </div>
        <PropertyTypesGrid />
      </section>

      {/* Process */}
      <section className="bg-night text-paper">
        <div className="shell py-20 lg:py-32">
          <div className="mb-14 grid gap-6 lg:mb-20 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Eyebrow tone="light">{t("process.eyebrow")}</Eyebrow>
              <h2 className="display-md mt-6 text-paper">{t("process.title")}</h2>
            </div>
            <div className="flex flex-col items-start gap-6 lg:col-span-4 lg:col-start-9 lg:items-end lg:justify-end">
              <p className="text-paper/70 lg:text-right">{t("process.note")}</p>
              <ButtonLink href="/how-it-works" variant="light">
                {tc("howItWorks")}
              </ButtonLink>
            </div>
          </div>
          <ProcessTimeline />
        </div>
      </section>

      {/* Principle */}
      <section className="shell py-20 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <Eyebrow>{t("principle.eyebrow")}</Eyebrow>
            <blockquote className="mt-8">
              <p className="font-display text-[2rem] leading-[1.15] tracking-[-0.01em] text-ink sm:text-[2.5rem] lg:text-[3.25rem]">
                <span className="text-beacon-ink">“</span>
                {t("principle.quote")}
                <span className="text-beacon-ink">”</span>
              </p>
            </blockquote>
            <ul className="mt-10 grid gap-4 sm:grid-cols-3">
              {(t.raw("principle.points") as string[]).map((p) => (
                <li key={p} className="border-t border-ink/40 pt-4 text-[0.9375rem] leading-snug text-ink/80">
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden lg:col-span-4 lg:col-start-9">
            <Image src={IMAGES.shutter.src} alt={IMAGES.shutter.alt[locale]} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* FAQ preview */}
      <section className="border-t border-line">
        <div className="shell grid gap-12 py-20 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-4">
            <Eyebrow>{t("faq.eyebrow")}</Eyebrow>
            <h2 className="display-md mt-6">{t("faq.title")}</h2>
            <ButtonLink href={{ pathname: "/about", hash: "faq" }} variant="text" className="mt-8">
              {tc("allQuestions")}
            </ButtonLink>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <FaqList limit={4} />
          </div>
        </div>
      </section>

      {/* Start: pick a property type */}
      <section className="bg-stone">
        <div className="shell py-20 lg:py-28">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Eyebrow>{t("cta.eyebrow")}</Eyebrow>
              <h2 className="display-lg mt-6">{t("cta.title")}</h2>
            </div>
            <p className="max-w-md text-lg leading-relaxed text-ink/80 lg:col-span-4 lg:col-start-9 lg:self-end">{t("cta.body")}</p>
          </div>
          <ul className="mt-12 grid gap-px border border-ink/15 bg-night/15 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
            {[...PROPERTY_TYPES, null].map((type) => (
              <li key={type ?? "other"}>
                <Link
                  href={type ? { pathname: "/sell", query: { type } } : "/sell"}
                  className="group flex h-full items-center justify-between gap-6 bg-stone px-6 py-7 transition-colors duration-300 hover:bg-night"
                >
                  <span>
                    <span className="block font-display text-2xl text-ink transition-colors group-hover:text-paper">
                      {type ? types(`${type}.name`) : t("cta.other")}
                    </span>
                    {type && <span className="eyebrow mt-1.5 block text-ink/75 transition-colors group-hover:text-paper/60">{types(`${type}.local`)}</span>}
                  </span>
                  <Arrow className="w-7 shrink-0 text-ink transition-[color,transform] duration-300 group-hover:translate-x-1 group-hover:text-ember" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
