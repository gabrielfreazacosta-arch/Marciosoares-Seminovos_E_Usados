import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { CONTACT_EMAIL, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Termos de uso",
  description: "Regras de uso deste site de veículos seminovos e usados.",
};

const contact = CONTACT_EMAIL
  ? `pelo WhatsApp ${SITE.phoneDisplay} ou pelo e-mail ${CONTACT_EMAIL}`
  : `pelo WhatsApp ${SITE.phoneDisplay}`;

const sections: LegalSection[] = [
  {
    heading: "Aceitação",
    paragraphs: [
      `Ao usar este site, de ${SITE.name}, você concorda com estes termos. Se não concordar, não use o site.`,
    ],
  },
  {
    heading: "O que este site é",
    paragraphs: [
      "Este site é uma vitrine de veículos seminovos e usados. Ele apresenta fotos, preços e informações dos carros e leva você a falar diretamente com o vendedor. O site não vende, não cobra e não recebe pagamentos.",
    ],
  },
  {
    heading: "Informações dos veículos",
    items: [
      "Preços, fotos, disponibilidade e demais informações podem mudar, e erros podem acontecer. Confirme preço, condições e disponibilidade com o vendedor antes de se deslocar.",
      "As fotos de cada anúncio são do veículo anunciado. Algumas imagens de apresentação do site, como a foto da página inicial, são ilustrativas e podem não representar um veículo disponível.",
      "O status de cada veículo (Disponível, Reservado ou Vendido) é informado pelo vendedor e pode demorar a refletir uma negociação em andamento.",
    ],
  },
  {
    heading: "Negociação",
    paragraphs: [
      "A negociação, o pagamento, a documentação e a entrega do veículo são combinados diretamente com o vendedor. Peça sempre contrato ou recibo por escrito, com os dados do veículo, o valor e as condições combinadas.",
    ],
  },
  {
    heading: "Assistente automático",
    paragraphs: [
      "O assistente do site responde com regras prontas e consulta o estoque publicado. Ele não é uma pessoa, não substitui o vendedor, não confirma reservas, preços finais, descontos, financiamento, garantia ou condições de pagamento. Só vale o que for confirmado com o vendedor.",
    ],
  },
  {
    heading: "Links para outros sites",
    paragraphs: [
      "O site tem links para serviços de terceiros, como WhatsApp e OLX. Eles têm regras próprias, e não somos responsáveis por seu conteúdo ou funcionamento.",
    ],
  },
  {
    heading: "Propriedade intelectual",
    paragraphs: [
      "O nome, o logotipo, os textos e o visual do site pertencem ao responsável pelo site. Não copie, reproduza ou use esse conteúdo sem autorização.",
    ],
  },
  {
    heading: "Uso adequado",
    items: [
      "Não use o site para enviar spam, coletar dados em massa ou tentar acessar áreas restritas, como o painel do vendedor.",
      "Não tente prejudicar o funcionamento do site ou do assistente.",
    ],
  },
  {
    heading: "Direitos do consumidor",
    paragraphs: [
      "Nada nestes termos afasta os direitos que a lei, em especial o Código de Defesa do Consumidor, garante a você.",
    ],
  },
  {
    heading: "Lei aplicável e foro",
    paragraphs: [
      "Estes termos seguem a lei brasileira. Fica eleito o foro da comarca de Salvador, Bahia, sem prejuízo do direito do consumidor de ajuizar ação no foro do seu domicílio.",
    ],
  },
  {
    heading: "Contato",
    paragraphs: [`Dúvidas sobre estes termos: fale conosco ${contact}.`],
  },
];

export default function TermosDeUsoPage() {
  return (
    <LegalPage
      eyebrow="Termos"
      title="Termos de uso"
      intro="As regras para usar este site, escritas de forma simples."
      sections={sections}
    />
  );
}