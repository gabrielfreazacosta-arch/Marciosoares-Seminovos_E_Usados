"use client";

import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/icons";
import { WHATSAPP_URL } from "@/lib/site";

/** Botão fixo de WhatsApp. Some no painel e na página do carro, que já tem o próprio botão. */
export function FloatingWhatsApp() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || /^\/veiculos\/[^/]+/.test(pathname)) return null;

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com o Marcio no WhatsApp"
      className="floating-wa group fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 flex h-14 items-center overflow-hidden rounded-full bg-whatsapp px-4 text-white shadow-[0_10px_30px_-8px_rgba(31,139,90,0.7)] transition-[background-color,transform] duration-200 hover:bg-whatsapp-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp active:scale-95 sm:right-6"
    >
      <WhatsAppIcon className="h-6 w-6 shrink-0" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold opacity-0 transition-[max-width,opacity,margin] duration-300 group-hover:ml-2 group-hover:max-w-[10rem] group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:max-w-[10rem] group-focus-visible:opacity-100">
        Falar no WhatsApp
      </span>
    </a>
  );
}