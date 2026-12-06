import type { MetadataRoute } from "next";
import { routing, type AppPathname } from "@/i18n/routing";
import { absoluteUrl } from "@/lib/seo";

const PAGES: { href: AppPathname; priority: number }[] = [
  { href: "/", priority: 1 },
  { href: "/sell", priority: 0.9 },
  { href: "/what-we-buy", priority: 0.8 },
  { href: "/how-it-works", priority: 0.8 },
  { href: "/about", priority: 0.7 },
  { href: "/privacy", priority: 0.2 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap(({ href, priority }) =>
    routing.locales.map((locale) => ({
      url: absoluteUrl(locale, href),
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l, absoluteUrl(l, href)])),
      },
    })),
  );
}
