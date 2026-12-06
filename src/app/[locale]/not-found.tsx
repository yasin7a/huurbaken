import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <section className="shell grid min-h-[60vh] content-center py-24">
      <p className="eyebrow text-beacon-ink">404</p>
      <h1 className="display-lg mt-6 max-w-3xl">{t("title")}</h1>
      <p className="mt-6 max-w-xl text-lg text-muted">{t("body")}</p>
      <div className="mt-10">
        <ButtonLink href="/">{t("home")}</ButtonLink>
      </div>
    </section>
  );
}
