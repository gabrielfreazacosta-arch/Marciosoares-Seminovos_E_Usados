import type { Metadata } from "next";
import { PageBanner } from "@/components/page-banner";
import { About } from "@/components/sections/about";
import { WhyUs } from "@/components/sections/why-us";

export const metadata: Metadata = {
  title: "Sobre",
  description: "Conheça o Marcio Soares, revenda independente de veículos seminovos e usados em Salvador.",
};

export default function SobrePage() {
  return (
    <>
      <PageBanner eyebrow="Sobre" title="Conheça o Marcio Soares" />
      <About />
      <WhyUs />
    </>
  );
}