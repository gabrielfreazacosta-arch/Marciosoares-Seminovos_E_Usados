import type { Metadata } from "next";
import { PageBanner } from "@/components/page-banner";
import { ContactCta } from "@/components/sections/contact-cta";
import { HowItWorks } from "@/components/sections/how-it-works";

export const metadata: Metadata = {
  title: "Como funciona",
  description: "Veja os três passos para comprar seu carro com o Marcio Soares, direto com o vendedor.",
};

export default function ComoFuncionaPage() {
  return (
    <>
      <PageBanner
        eyebrow="Como funciona"
        title="Simples do começo ao fim"
        description="Sem cadastro e sem complicação: você escolhe, confere e conversa direto com o vendedor."
      />
      <HowItWorks />
      <ContactCta />
    </>
  );
}