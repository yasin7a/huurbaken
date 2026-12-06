import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Arrow } from "@/components/ui/Arrow";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { TYPE_IMAGES } from "@/lib/images";
import { PROPERTY_TYPES } from "@/lib/lead-schema";
import { pad } from "@/lib/utils";

// first card is the big one
const LAYOUT = ["lg:col-span-7 lg:row-span-2", "lg:col-span-5", "lg:col-span-5", "lg:col-span-6", "lg:col-span-6"];
const ASPECT = ["aspect-[4/3] lg:aspect-auto lg:h-full", "aspect-[16/9]", "aspect-[16/9]", "aspect-[16/9]", "aspect-[16/9]"];

export async function PropertyTypesGrid() {
  const t = await getTranslations("types");
  const locale = (await getLocale()) as Locale;

  return (
    <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-12">
      {PROPERTY_TYPES.map((type, i) => (
        <Link
          key={type}
          href={{ pathname: "/what-we-buy", hash: type }}
          className={`reveal group flex flex-col ${LAYOUT[i]} ${i === 0 ? "md:col-span-2 lg:col-span-7" : ""}`}
        >
          <div className={`relative overflow-hidden ${ASPECT[i]} ${i === 0 ? "lg:min-h-[30rem]" : ""}`}>
            <Image
              src={TYPE_IMAGES[type].src}
              alt={TYPE_IMAGES[type].alt[locale]}
              fill
              sizes={i === 0 ? "(min-width: 1024px) 58vw, 100vw" : "(min-width: 1024px) 42vw, (min-width: 768px) 50vw, 100vw"}
              className="object-cover transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.035]"
            />
          </div>
          <div className="mt-5 flex items-start justify-between gap-6 border-t border-line pt-5">
            <div>
              <p className="eyebrow text-ink/75">
                {t(`${type}.local`)} · {t(`${type}.meta`)}
              </p>
              <h3 className="mt-2 text-[1.75rem] leading-tight transition-colors group-hover:text-beacon-ink">{t(`${type}.name`)}</h3>
              {i === 0 && <p className="mt-3 max-w-md leading-relaxed text-ink/75">{t(`${type}.body`)}</p>}
            </div>
            <Arrow className="mt-3 w-7 shrink-0 text-ink transition-transform duration-300 group-hover:translate-x-1" />
          </div>
        </Link>
      ))}
    </div>
  );
}

export async function PropertyTypesList() {
  const t = await getTranslations("types");
  const tc = await getTranslations("common");
  const locale = (await getLocale()) as Locale;

  return (
    <div className="divide-y divide-line border-y border-line">
      {PROPERTY_TYPES.map((type, i) => (
        <article id={type} key={type} className="reveal grid scroll-mt-28 gap-8 py-12 md:grid-cols-12 md:items-center lg:py-16">
          <div className={`relative aspect-[16/10] overflow-hidden md:col-span-6 ${i % 2 ? "md:order-2 md:col-start-7" : ""}`}>
            <Image src={TYPE_IMAGES[type].src} alt={TYPE_IMAGES[type].alt[locale]} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className={`min-w-0 md:col-span-5 ${i % 2 ? "md:order-1 md:col-start-1" : "md:col-start-8"}`}>
            <p className="font-display text-xl text-beacon-ink italic">{pad(i + 1)}</p>
            <h3 className="mt-4 text-[1.875rem] leading-tight sm:text-[2.25rem]">{t(`${type}.name`)}</h3>
            <p className="eyebrow mt-3 text-ink/75">
              {t(`${type}.local`)} · {t(`${type}.meta`)}
            </p>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/80">{t(`${type}.body`)}</p>
            <Link
              href={{ pathname: "/sell", query: { type } }}
              className="eyebrow mt-8 inline-flex items-center gap-3 text-ink underline decoration-ink/30 underline-offset-[6px] hover:decoration-beacon-ink"
            >
              {tc("requestOffer")}
              <Arrow className="w-6" />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
