import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  tone?: "dark" | "light";
  as?: "p" | "h2";
};

export function Eyebrow({ children, className = "", tone = "dark", as: Tag = "p" }: Props) {
  return (
    <Tag className={`eyebrow flex items-center gap-3 font-sans ${tone === "dark" ? "text-ink/75" : "text-paper/70"} ${className}`}>
      <span aria-hidden="true" className={`h-px w-8 ${tone === "dark" ? "bg-beacon" : "bg-ember"}`} />
      {children}
    </Tag>
  );
}
