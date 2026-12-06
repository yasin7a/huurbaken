import type { ReactNode } from "react";

// <html> is rendered in [locale]/layout.tsx
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
