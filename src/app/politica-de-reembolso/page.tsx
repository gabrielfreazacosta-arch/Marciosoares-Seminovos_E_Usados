import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { REFUND_POLICY_TEXT } from "@/lib/legal";
import { CONTACT_EMAIL, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Reembolso e desistência",
  description: "Como funcionam pagamentos, sinal, reservas e desistência na compra de um veículo.",
};

const contact = CONTACT_EMAIL
  ? `pelo WhatsApp ${SITE.phoneDisplay} ou pelo e-mail ${CONTACT_EMAIL}`
  : `pelo WhatsApp ${SITE.phoneDisplay}`;

const sellerText =
  REFUND_POLICY_TEXT.trim() !== ""
    ? REFUND_POLICY_TEXT
    : "As condições específicas de devolução de valores e de eventual garantia são informadas pelo vendedor antes do fechamento do negócio e devem constar do contrato ou do recibo.";

const sections: LegalSection[] = [
  {
    heading: "Este site não cobra nada",
    paragraphs: [
      "Este site é uma vitrine de veículos. Ele não vende, não cobra e não recebe pagamentos. Por isso não existe reembolso de valores pagos pelo site.",
    ],
  },
  {
    heading: "Pagamentos, sinal e reservas",
    items: [
      "Pagamentos, sinal e reservas são combinados diretamente com o vendedor.",
      "Peça sempre contrato ou recibo por escrito, com o veículo, o valor, a data e as condições de devolução, se houver.",
      `Para sua segurança, só faça pagamentos depois de confirmar os dados com o contato oficial do vendedor (WhatsApp ${SITE.phoneDisplay}). Desconfie de pedidos de depósito feitos por outros números ou links.`,
      "O assistente automático do site não faz reservas.",
    ],
  },
  {
    heading: "Desistência (direito de arrependimento)",
    paragraphs: [
      "Quando a compra é fechada fora do estabelecimento comercial, inclusive à distância, o Código de Defesa do Consumidor (art. 49) pode garantir ao consumidor o direito de desistir em até 7 dias. Se isso se aplica ao seu caso depende das circunstâncias do negócio. Confirme as condições com o vendedor antes de fechar e peça que fiquem por escrito.",
    ],
  },
  {
    heading: "Defeitos e garantia",
    paragraphs: [
      "Informações sobre garantia, vistoria ou histórico do veículo não estão publicadas neste site. Pergunte ao vendedor e peça as respostas por escrito. Mesmo em veículos usados, a lei pode garantir direitos ao consumidor em caso de defeito.",
    ],
  },
  {
    heading: "Condições do vendedor",
    paragraphs: [sellerText],
  },
  {
    heading: "Como falar sobre um problema",
    paragraphs: [`Se tiver qualquer questão sobre uma compra, fale conosco ${contact}.`],
  },
];

export default function PoliticaDeReembolsoPage() {
  return (
    <LegalPage
      eyebrow="Reembolso"
      title="Reembolso e desistência"
      intro="Como funcionam pagamentos, sinal, reservas e desistência na compra de um veículo."
      sections={sections}
    />
  );
}