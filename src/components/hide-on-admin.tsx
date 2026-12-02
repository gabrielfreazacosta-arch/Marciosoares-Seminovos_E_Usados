"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Esconde o menu e o rodapé do site público dentro do painel. */
export function HideOnAdmin({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return <>{children}</>;
}