import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { routing, type AppPathname, type Locale } from "@/i18n/routing";
import { SITE_URL } from "./site";

type PageKey = "home" | "whatWeBuy" | "howItWorks" | "sell" | "about" | "privacy";

export function absoluteUrl(locale: Locale, href: AppPathname) {
  return SITE_URL + getPathname({ locale, href });
}

export async function pageMetadata(locale: Locale, page: PageKey, href: AppPathname): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `meta.${page}` });
  const title = t("title");
  const description = t("description");

  const languages = Object.fromEntries(routing.locales.map((l) => [l, absoluteUrl(l, href)]));

  return {
    title: page === "home" ? { absolute: title } : title,
    description,
    alternates: {
      canonical: absoluteUrl(locale, href),
      languages: { ...languages, "x-default": absoluteUrl(routing.defaultLocale, href) },
    },
    openGraph: {
      type: "website",
      siteName: "Huurbaken",
      title,
      description,
      url: absoluteUrl(locale, href),
      locale: locale === "nl" ? "nl_NL" : "en_GB",
      alternateLocale: locale === "nl" ? ["en_GB"] : ["nl_NL"],
      images: [{ url: `${SITE_URL}/images/house-soft-light.jpg`, width: 2400, height: 1350, alt: "Huurbaken" }],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
