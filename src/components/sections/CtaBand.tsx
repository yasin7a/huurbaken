import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/brand/Logo";

export async function CtaBand() {
  const t = await getTranslations("ctaBand");
  const tc = await getTranslations("common");

  return (
    <section className="shell py-16 lg:py-24">
      <div className="relative overflow-hidden bg-night px-7 py-14 text-paper sm:px-12 lg:px-16 lg:py-20">
        <Logo tone="light" markOnly className="pointer-events-none absolute -right-10 -bottom-16 h-80 w-auto opacity-[0.07]" />
        <div className="relative grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h2 className="display-md text-paper">{t("title")}</h2>
            <p className="mt-5 max-w-xl text-lg text-paper/75">{t("body")}</p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <ButtonLink href="/sell" variant="light">
              {tc("requestOffer")}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
