import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { Arrow } from "./Arrow";

type Variant = "primary" | "outline" | "light" | "text";

const base =
  "group inline-flex items-center justify-center gap-3 whitespace-nowrap transition-[background-color,color,border-color] duration-300 ease-out-soft";

export const buttonStyles: Record<Variant, string> = {
  primary: `${base} rounded-full bg-beacon px-7 py-4 text-[0.75rem] font-semibold tracking-[0.18em] uppercase text-paper hover:bg-beacon-dark`,
  outline: `${base} rounded-full border border-ink/30 px-6 py-3.5 text-[0.75rem] font-semibold tracking-[0.18em] uppercase text-ink hover:border-ink hover:bg-night hover:text-paper`,
  light: `${base} rounded-full bg-paper px-7 py-4 text-[0.75rem] font-semibold tracking-[0.18em] uppercase text-ink hover:bg-white`,
  text: `${base} text-[0.75rem] font-semibold tracking-[0.18em] uppercase text-ink underline decoration-ink/30 underline-offset-[6px] hover:decoration-beacon`,
};

type Props = {
  href: ComponentProps<typeof Link>["href"];
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
};

export function ButtonLink({ href, variant = "primary", arrow = true, className = "", children }: Props) {
  return (
    <Link href={href} className={`${buttonStyles[variant]} ${className}`}>
      {children}
      {arrow && <Arrow className="w-6 transition-transform duration-300 ease-out-soft group-hover:translate-x-1" />}
    </Link>
  );
}
