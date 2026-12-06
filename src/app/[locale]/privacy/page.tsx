import { getTranslations, setRequestLocale } from "next-intl/server";
import { Eyebrow } from "@/components/ui/Eyebrow";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { CONTACT } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  return pageMetadata(locale as Locale, "privacy", "/privacy");
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  const sections = t.raw("sections") as { title: string; body: string }[];

  return (
    <article className="shell grid gap-10 pt-10 pb-24 lg:grid-cols-12 lg:pt-16">
      <header className="lg:col-span-4">
        <Eyebrow>{t("eyebrow")}</Eyebrow>
        <h1 className="display-lg mt-6">{t("title")}</h1>
        <p className="mt-6 text-sm text-muted">{t("updated")}</p>
      </header>
      <div className="lg:col-span-7 lg:col-start-6">
        {sections.map((s) => (
          <section key={s.title} className="border-t border-line py-8">
            <h2 className="text-2xl">{s.title}</h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-ink/80">{s.body}</p>
          </section>
        ))}
        <p className="border-t border-line pt-8">
          <a href={`mailto:${CONTACT.email}`} className="font-display text-xl text-ink hover:text-beacon-ink">
            {CONTACT.email}
          </a>
        </p>
      </div>
    </article>
  );
}
