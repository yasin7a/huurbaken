import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/Logo";
import { Link } from "@/i18n/navigation";
import { CONTACT } from "@/lib/site";

export async function Footer() {
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");

  const links = [
    { href: "/what-we-buy", label: nav("whatWeBuy") },
    { href: "/how-it-works", label: nav("howItWorks") },
    { href: "/about", label: nav("about") },
    { href: "/sell", label: nav("sell") },
  ] as const;

  return (
    <footer className="bg-night-deep text-paper">
      <div className="shell grid gap-12 pt-16 pb-10 md:grid-cols-12 lg:pt-24">
        <div className="md:col-span-5">
          <Logo tone="light" className="h-8 w-auto" />
          <p className="mt-6 max-w-sm font-display text-2xl leading-snug text-paper/90">{t("claim")}</p>
        </div>

        <div className="md:col-span-3 md:col-start-7">
          <p className="eyebrow text-paper/65">{t("siteTitle")}</p>
          <ul className="mt-5 space-y-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-paper/85 transition-colors hover:text-ember">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="eyebrow text-paper/65">{t("contactTitle")}</p>
          <ul className="mt-5 space-y-3 text-paper/85">
            <li>
              <a href={`mailto:${CONTACT.email}`} className="transition-colors hover:text-ember">
                {CONTACT.email}
              </a>
            </li>
            <li>
              <a href={CONTACT.phoneHref} className="transition-colors hover:text-ember">
                {CONTACT.phone}
              </a>
            </li>
            <li className="text-paper/60">{t("hours")}</li>
          </ul>
        </div>
      </div>

      <div className="shell">
        <div className="flex flex-col gap-4 border-t border-line-light py-8 text-[0.8125rem] text-paper/65 md:flex-row md:items-center md:justify-between">
          <p>{t("rights", { year: new Date().getFullYear() })}</p>
          <p className="max-w-xl md:text-center">{t("note")}</p>
          <p className="flex gap-5">
            <Link href="/privacy" className="hover:text-ember">
              {t("privacy")}
            </Link>
            <a href="https://unsplash.com" rel="noopener" className="hover:text-ember">
              {t("credits")}
            </a>
          </p>
        </div>
        {/* space for MobileCta */}
        <div className="h-20 lg:hidden" aria-hidden="true" />
      </div>
    </footer>
  );
}
