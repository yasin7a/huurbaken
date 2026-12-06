"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { buttonStyles } from "@/components/ui/Button";
import { Arrow } from "@/components/ui/Arrow";
import { Link, usePathname } from "@/i18n/navigation";
import type { AppPathname } from "@/i18n/routing";
import { pad } from "@/lib/utils";

const NAV: { href: AppPathname; key: "whatWeBuy" | "howItWorks" | "about" }[] = [
  { href: "/what-we-buy", key: "whatWeBuy" },
  { href: "/how-it-works", key: "howItWorks" },
  { href: "/about", key: "about" },
];

export function Header() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const otherLocale = locale === "nl" ? "en" : "nl";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-[background-color,border-color,box-shadow] duration-300 ${
          scrolled || open ? "border-b border-line bg-paper/92 backdrop-blur-md" : "border-b border-transparent bg-paper"
        }`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-night focus:px-4 focus:py-2 focus:text-paper"
        >
          {t("skip")}
        </a>

        <div className="shell flex h-[4.5rem] items-center gap-6 lg:h-[5.5rem]">
          <Link href="/" className="shrink-0" aria-label={`Huurbaken – ${t("home")}`}>
            <Logo className="h-7 w-auto lg:h-8" />
          </Link>

          <div className="hidden items-center gap-5 xl:flex" aria-hidden="true">
            <span className="h-px w-16 bg-night/30" />
            <span className="eyebrow max-w-[15rem] text-[0.625rem] leading-relaxed text-ink/75">{t("tagline")}</span>
          </div>

          <nav aria-label="Main" className="ml-auto hidden items-center gap-2 lg:flex">
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full border px-5 py-2.5 text-[0.6875rem] font-semibold tracking-[0.16em] uppercase transition-colors duration-300 ${
                    active ? "border-ink bg-night text-paper" : "border-ink/25 text-ink hover:border-ink"
                  }`}
                >
                  {t(item.key)}
                </Link>
              );
            })}
            <Link
              href={pathname}
              locale={otherLocale}
              aria-label={t("switchAria")}
              hrefLang={otherLocale}
              className="ml-1 grid size-10 place-items-center rounded-full border border-ink/25 text-[0.6875rem] font-semibold tracking-[0.1em] text-ink transition-colors hover:border-ink"
            >
              {t("switchLabel")}
            </Link>
            <Link href="/sell" className={`${buttonStyles.primary} ml-2 px-6! py-3! text-[0.6875rem]`}>
              {t("sell")}
            </Link>
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:hidden">
            <Link
              href={pathname}
              locale={otherLocale}
              aria-label={t("switchAria")}
              hrefLang={otherLocale}
              className="grid size-11 place-items-center rounded-full border border-ink/25 text-[0.6875rem] font-semibold tracking-[0.1em] text-ink"
            >
              {t("switchLabel")}
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="flex h-11 items-center gap-3 rounded-full border border-ink/25 pr-4 pl-5 text-[0.6875rem] font-semibold tracking-[0.16em] text-ink uppercase"
            >
              {open ? t("close") : t("menu")}
              <span aria-hidden="true" className="relative block h-2.5 w-4">
                <span className={`absolute left-0 h-px w-4 bg-night transition-transform duration-300 ${open ? "top-1/2 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-px w-4 bg-night transition-transform duration-300 ${open ? "top-1/2 -rotate-45" : "bottom-0"}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* has to live outside <header>, backdrop-filter breaks position:fixed */}
      <div id="mobile-menu" hidden={!open} className="fixed inset-x-0 top-[4.5rem] bottom-0 z-40 overflow-y-auto border-t border-line bg-paper lg:hidden">
        <nav
          aria-label="Mobile"
          className="shell flex min-h-full flex-col pt-6 pb-10"
          onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
        >
          <ul className="divide-y divide-line border-b border-line">
            {[{ href: "/" as const, key: "home" as const }, ...NAV].map((item, i) => (
              <li key={item.href}>
                <Link href={item.href} className="flex items-baseline gap-5 py-5 font-display text-[2.25rem] leading-none text-ink">
                  <span className="eyebrow w-6 text-beacon-ink">{pad(i + 1)}</span>
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/sell" className={`${buttonStyles.primary} mt-8 w-full`}>
            {t("sell")}
            <Arrow className="w-6" />
          </Link>
          <p className="eyebrow mt-auto pt-10 text-ink/75">{t("tagline")}</p>
        </nav>
      </div>
    </>
  );
}
