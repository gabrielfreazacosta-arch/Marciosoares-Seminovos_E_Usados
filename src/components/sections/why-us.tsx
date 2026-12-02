import type { ComponentType, SVGProps } from "react";
import { ClipboardIcon, MessageIcon, SearchIcon, UserIcon } from "@/components/icons";
import { Container } from "@/components/container";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";

interface Benefit {
  title: string;
  description: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const BENEFITS: readonly Benefit[] = [
  {
    title: "Contato direto com o vendedor",
    description: "Você conversa com quem conhece o carro, sem intermediários.",
    Icon: UserIcon,
  },
  {
    title: "Navegação prática",
    description: "Filtre por marca, preço, ano e quilometragem em poucos toques.",
    Icon: SearchIcon,
  },
  {
    title: "Informações claras",
    description: "Fotos, preço, ano, quilometragem e itens de cada veículo à vista.",
    Icon: ClipboardIcon,
  },
  {
    title: "Negociação pelo WhatsApp",
    description: "Um toque e a conversa já começa com o carro que você escolheu.",
    Icon: MessageIcon,
  },
];

export function WhyUs() {
  return (
    <section aria-labelledby="porque-title" className="bg-surface py-16 sm:py-20">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Por que o Marcio Soares" title="Comprar carro pode ser simples." id="porque-title" />
        </Reveal>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ title, description, Icon }, index) => (
            <li key={title}>
              <Reveal delay={index * 70} className="h-full">
                <div className="h-full rounded-2xl border border-line bg-white p-6">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-brand">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-[15px] font-bold leading-snug text-navy">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}