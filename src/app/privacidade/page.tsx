import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { CONTACT_EMAIL, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: "Como este site trata dados pessoais, conforme a Lei Geral de Proteção de Dados (LGPD).",
};

const contact = CONTACT_EMAIL
  ? `pelo WhatsApp ${SITE.phoneDisplay} ou pelo e-mail ${CONTACT_EMAIL}`
  : `pelo WhatsApp ${SITE.phoneDisplay}`;

const sections: LegalSection[] = [
  {
    heading: "Quem é o responsável",
    paragraphs: [
      `O responsável pelo tratamento dos seus dados pessoais neste site (o controlador, na linguagem da LGPD) é ${SITE.name}, de ${SITE.owner}.`,
      `Para qualquer assunto sobre privacidade, fale conosco ${contact}.`,
    ],
    showCompany: true,
  },
  {
    heading: "Quais dados tratamos hoje",
    items: [
      "Dados que você escolhe enviar: se você falar com o Marcio por WhatsApp ou e-mail, ele recebe o que você mandar, como nome, telefone e o carro de interesse.",
      "Conversa com o assistente automático: o texto digitado é enviado ao servidor do site apenas para gerar a resposta. Esta versão não guarda o histórico das conversas. Evite digitar dados pessoais sensíveis.",
      "Dados técnicos de acesso: os servidores que hospedam o site podem registrar endereço IP, data, hora e páginas acessadas, por segurança, para o funcionamento do site e para cumprir obrigação legal. Para limitar abusos, o site também conta, de forma temporária e na memória do servidor, quantas mensagens cada visitante envia ao assistente.",
      "Painel do vendedor: para as pessoas autorizadas, e-mail, nome e senha, que é guardada de forma criptografada.",
      "Hoje o site não tem formulário de cadastro e não usa ferramentas de análise de audiência nem de publicidade.",
    ],
  },
  {
    heading: "Para que usamos os dados e qual a base legal",
    items: [
      "Responder suas dúvidas e atender seu interesse em um veículo: procedimentos preliminares a um contrato, a pedido do titular (LGPD, art. 7º, V).",
      "Manter o site seguro, funcionando e protegido contra abusos: legítimo interesse (art. 7º, IX).",
      "Cumprir obrigações legais e regulatórias (art. 7º, II).",
      "Qualquer outro uso, como enviar ofertas ou novidades: somente com o seu consentimento (art. 7º, I), que você pode retirar quando quiser.",
    ],
  },
  {
    heading: "Compartilhamento",
    paragraphs: [
      "Não vendemos dados pessoais. Podemos compartilhar dados apenas com serviços necessários ao funcionamento do site, como a hospedagem, e com autoridades, quando a lei exigir.",
      "Ao tocar em links para WhatsApp, e-mail ou OLX, você passa a seguir as regras e as políticas de privacidade desses serviços.",
    ],
  },
  {
    heading: "Por quanto tempo guardamos",
    paragraphs: [
      "Guardamos os dados pelo tempo necessário para atender você e para cumprir obrigações legais. Depois disso, eles são eliminados ou anonimizados.",
    ],
  },
  {
    heading: "Seus direitos",
    paragraphs: ["A LGPD (art. 18) garante a você, a qualquer momento e mediante pedido, o direito de:"],
    items: [
      "confirmar se tratamos seus dados e acessá-los;",
      "corrigir dados incompletos, inexatos ou desatualizados;",
      "pedir anonimização, bloqueio ou eliminação de dados desnecessários ou tratados fora da lei;",
      "pedir a portabilidade dos dados;",
      "saber com quem compartilhamos seus dados;",
      "retirar o consentimento quando ele for a base do tratamento.",
    ],
  },
  {
    heading: "Como exercer seus direitos",
    paragraphs: [
      `Envie seu pedido ${contact}. Se não ficar satisfeito com a resposta, você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).`,
    ],
  },
  {
    heading: "Segurança",
    paragraphs: [
      "Adotamos medidas técnicas para proteger os dados, como senhas armazenadas com criptografia e acesso restrito ao painel do vendedor. Nenhum sistema é totalmente imune a falhas, e por isso pedimos que você não envie dados sensíveis pelo chat.",
    ],
  },
  {
    heading: "Crianças e adolescentes",
    paragraphs: [
      "Este site é voltado a adultos interessados em comprar veículos. Não coletamos dados de crianças de propósito.",
    ],
  },
  {
    heading: "Mudanças nesta política",
    paragraphs: [
      "Se passarmos a usar formulários, ferramentas de análise ou qualquer outro tratamento novo de dados, esta página será atualizada antes e, quando necessário, pediremos o seu consentimento.",
    ],
  },
];

export default function PrivacidadePage() {
  return (
    <LegalPage
      eyebrow="Privacidade"
      title="Política de privacidade"
      intro="Explicamos, de forma direta, quais dados este site trata e quais são os seus direitos."
      sections={sections}
    />
  );
}