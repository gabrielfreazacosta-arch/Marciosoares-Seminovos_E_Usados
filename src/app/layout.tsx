import type { Metadata, Viewport } from "next";
import { Manrope, Plus_Jakarta_Sans } from "next/font/google";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { IntroScreen } from "@/components/intro-screen";
import { INTRO_SCRIPT } from "@/lib/intro-script";
import { HideOnAdmin } from "@/components/hide-on-admin";
import { FloatingWhatsApp } from "@/components/floating-whatsapp";
import { AssistantWidget } from "@/components/assistant/assistant-widget";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Marcio Soares Seminovos e Usados | Salvador, Bahia",
    template: "%s | Marcio Soares Seminovos e Usados",
  },
  description:
    "Revenda independente de veÃ­culos seminovos e usados em Salvador, Bahia. Atendimento direto com Marcio Soares.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Marcio Soares Seminovos e Usados",
    title: "Marcio Soares Seminovos e Usados | Salvador, Bahia",
    description:
      "Encontre veÃ­culos selecionados, confira todos os detalhes e negocie diretamente com o Marcio Soares.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#12395a",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
        <html lang="pt-BR" className={`${manrope.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans">
                <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        <IntroScreen />
        <noscript>
          <style>{".reveal{opacity:1!important;transform:none!important}"}</style>
        </noscript>
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Ir para o conteÃºdo
        </a>
        <HideOnAdmin><Header /></HideOnAdmin>
        <main id="conteudo" className="flex-1">
          {children}
        </main>
        <HideOnAdmin><Footer /></HideOnAdmin>
        <FloatingWhatsApp />
        {process.env.ASSISTANT_ENABLED !== "false" ? <AssistantWidget /> : null}
      </body>
    </html>
  );
}