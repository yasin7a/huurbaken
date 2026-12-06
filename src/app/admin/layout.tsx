import type { Metadata } from "next";
import type { ReactNode } from "react";
import { hanken, instrument } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: "Leads · Huurbaken admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${instrument.variable} ${hanken.variable}`}>
      <body className="min-h-dvh bg-paper">{children}</body>
    </html>
  );
}
