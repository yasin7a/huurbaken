import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { IMAGES } from "@/lib/images";
import type { Locale } from "@/i18n/routing";
import { pad } from "@/lib/utils";

export async function Situations() {
  const t = await getTranslations("home");
  const locale = (await getLocale()) as Locale;
  const items = t.raw("situations.items") as { title: string; body: string }[];

  return (
    <section className="border-t border-line bg-sand/60">
      <div className="shell grid gap-12 py-20 lg:grid-cols-12 lg:gap-8 lg:py-32">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Eyebrow>{t("situations.eyebrow")}</Eyebrow>
            <h2 className="display-md mt-6 max-w-md">{t("situations.title")}</h2>
            <div className="relative mt-10 hidden aspect-[4/5] max-w-sm overflow-hidden lg:block">
              <Image src={IMAGES.stripes.src} alt={IMAGES.stripes.alt[locale]} fill sizes="400px" className="object-cover" />
            </div>
          </div>
        </div>

        <ol className="lg:col-span-6 lg:col-start-7">
          {items.map((item, i) => (
            <li
              key={item.title}
              className="reveal grid grid-cols-[3.5rem_1fr] gap-x-4 border-t border-line py-9 first:border-t-0 first:pt-0 sm:grid-cols-[5rem_1fr]"
            >
              <span className="font-display text-2xl text-beacon-ink italic">{pad(i + 1)}</span>
              <div>
                <h3 className="text-[1.75rem] leading-tight">{item.title}</h3>
                <p className="mt-3 max-w-lg leading-relaxed text-ink/75">{item.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
