"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { buttonStyles } from "@/components/ui/Button";
import { Arrow } from "@/components/ui/Arrow";
import { Link, usePathname } from "@/i18n/navigation";

// hidden until the hero button is scrolled out of view, and on the form page
export function MobileCta() {
  const t = useTranslations();
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname === "/sell") return null;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-500 ease-out-soft lg:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
      inert={!visible}
    >
      <Link href="/sell" className={`${buttonStyles.primary} w-full py-3.5!`}>
        {t("common.requestOffer")}
        <Arrow className="w-6" />
      </Link>
    </div>
  );
}
