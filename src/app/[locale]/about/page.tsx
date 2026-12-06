import { getTranslations, setRequestLocale } from "next-intl/server";
import { CtaBand } from "@/components/sections/CtaBand";
import { FaqList, faqSchema, getFaqItems } from "@/components/sections/Faq";
import { PageHero } from "@/components/sections/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { Eyebrow } from "@/components/ui/Eyebrow";
import type { Locale } from "@/i18n/routing";
import { IMAGES } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";
import { CONTACT } from "@/lib/site";
import { pad } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  return pageMetadata(locale as Locale, "about", "/about");
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const tf = await getTranslations("footer");
  const story = t.raw("story") as string[];
  const promises = t.raw("promises") as { title: string; body: string }[];
  const faq = await getFaqItems();

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} image={{ src: IMAGES.garden.src, alt: IMAGES.garden.alt[locale] }} />

      <section className="shell grid gap-10 py-16 lg:grid-cols-12 lg:gap-8 lg:py-24">
        <div className="lg:col-span-4">
          <Eyebrow as="h2">{t("storyTitle")}</Eyebrow>
        </div>
        <div className="space-y-6 lg:col-span-7 lg:col-start-6">
          {story.map((p, i) => (
            <p key={i} className={i === 0 ? "font-display text-[1.75rem] leading-snug text-ink lg:text-[2.125rem]" : "text-lg leading-relaxed text-ink/80"}>
              {p}
            </p>
          ))}
        </div>
      </section>

      <section className="bg-night text-paper">
        <div className="shell py-20 lg:py-28">
          <Eyebrow tone="light" as="h2">
            {t("promisesTitle")}
          </Eyebrow>
          <ol className="mt-12 grid gap-px bg-line-light sm:grid-cols-2">
            {promises.map((p, i) => (
              <li key={p.title} className="bg-night py-8 sm:p-10">
                <p className="font-display text-xl text-ember italic">{pad(i + 1)}</p>
                <h3 className="mt-4 text-[1.875rem] leading-tight text-paper">{p.title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-paper/70">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="faq" className="shell grid scroll-mt-24 gap-12 py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-4">
          <h2 className="display-md">{t("faqTitle")}</h2>
          <div className="mt-10 border-t border-line pt-8">
            <h3 className="text-2xl">{t("contactTitle")}</h3>
            <p className="mt-3 leading-relaxed text-ink/80">{t("contactBody")}</p>
            <p className="mt-6 flex flex-col gap-2 font-display text-xl text-ink">
              <a href={CONTACT.phoneHref} className="hover:text-beacon-ink">
                {CONTACT.phone}
              </a>
              <a href={`mailto:${CONTACT.email}`} className="hover:text-beacon-ink">
                {CONTACT.email}
              </a>
            </p>
            <p className="mt-3 text-sm text-muted">{tf("hours")}</p>
          </div>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <FaqList />
        </div>
      </section>

      <CtaBand />
      <JsonLd data={faqSchema(faq)} />
    </>
  );
}
