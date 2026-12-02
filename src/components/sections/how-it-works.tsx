import type { ComponentType, SVGProps } from "react";
import { CarIcon, EyeIcon, SearchIcon, ShieldCheckIcon } from "@/components/icons";
import { Container } from "@/components/container";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";

interface Step {
  title: string;
  description: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const STEPS: readonly Step[] = [
  {
    title: "Escolha o veículo",
    description: "Navegue pelo catálogo e encontre o carro que combina com você.",
    Icon: SearchIcon,
  },
  {
    title: "Confira fotos, preço e informações",
    description: "Veja todos os detalhes do veículo antes de entrar em contato.",
    Icon: EyeIcon,
  },
  {
    title: "Entre em contato e combine os próximos passos",
    description: "Fale com o Marcio pelo WhatsApp ou envie uma mensagem pelo site.",
    Icon: ShieldCheckIcon,
  },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="passos-title" className="bg-white py-16 sm:py-20">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Como funciona" title="Três passos até o seu carro." id="passos-title" />
        </Reveal>

        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map(({ title, description, Icon }, index) => (
            <li key={title}>
              <Reveal delay={index * 450}>
                <div className="flex items-center gap-4" aria-hidden="true">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="relative block h-0 flex-1 border-t-2 border-dashed border-[#c5d3dc]">
                    <span className="road-fill absolute -top-0.5 left-0 right-0 h-0.5 bg-brand" />
                    <span className="road-car absolute -top-[13px] grid h-6 w-6 -translate-x-full place-items-center rounded-full bg-brand text-white">
                      <CarIcon className="h-3.5 w-3.5" />
                    </span>
                  </span>
                </div>
                <h3 className="mt-5 flex items-start gap-2 font-display text-base font-bold leading-snug text-navy">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>
                    <span className="sr-only">Passo {index + 1}: </span>
                    {title}
                  </span>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}