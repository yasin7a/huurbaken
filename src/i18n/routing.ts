import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["nl", "en"],
  defaultLocale: "nl",
  localePrefix: "always",
  // folder name -> url per language
  pathnames: {
    "/": "/",
    "/what-we-buy": { nl: "/wat-we-kopen", en: "/what-we-buy" },
    "/how-it-works": { nl: "/werkwijze", en: "/how-it-works" },
    "/sell": { nl: "/verkopen", en: "/sell" },
    "/about": { nl: "/over-ons", en: "/about" },
    "/privacy": { nl: "/privacy", en: "/privacy" },
  },
});

export type Locale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof routing.pathnames;
