import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Política de cookies",
  description: "Quais cookies e tecnologias de armazenamento este site usa.",
};

const sections: LegalSection[] = [
  {
    heading: "O que são cookies",
    paragraphs: [
      "Cookies são pequenos arquivos que o site guarda no seu aparelho. Existem também tecnologias parecidas, como o armazenamento da sessão do navegador.",
    ],
  },
  {
    heading: "O que este site usa",
    paragraphs: [
      "Este site usa apenas o que é necessário para funcionar. Não usamos cookies de análise de audiência, de publicidade nem de rastreamento.",
    ],
    table: {
      caption: "Cookies e tecnologias de armazenamento usados pelo site",
      head: ["Nome", "Tipo", "Para que serve", "Duração"],
      rows: [
        [
          "mc_session",
          "Cookie (só no painel do vendedor)",
          "Mantém o vendedor conectado depois do login. Não é criado para quem apenas visita o site.",
          "Até 7 dias ou até sair",
        ],
        [
          "ms_intro",
          "Armazenamento da sessão",
          "Lembra que a animação de entrada já foi mostrada nesta visita. Não contém dado pessoal nem identificador.",
          "Até fechar a aba",
        ],
      ],
    },
  },
  {
    heading: "Por que não mostramos um aviso de cookies",
    paragraphs: [
      "O que usamos hoje é necessário ao funcionamento e não identifica visitantes. Por isso não pedimos consentimento. Se um dia passarmos a usar ferramentas de análise ou de publicidade, mostraremos um aviso com a opção de aceitar ou recusar antes de ativá-las, e esta página será atualizada.",
    ],
  },
  {
    heading: "Cookies de outros sites",
    paragraphs: [
      "Ao tocar em links para WhatsApp, OLX ou e-mail, você sai deste site. Esses serviços podem usar os próprios cookies, de acordo com as políticas deles.",
    ],
  },
  {
    heading: "Como controlar cookies",
    paragraphs: [
      "Você pode apagar ou bloquear cookies nas configurações do seu navegador. Bloquear o cookie de login só impede o acesso ao painel do vendedor.",
    ],
  },
];

export default function PoliticaDeCookiesPage() {
  return (
    <LegalPage
      eyebrow="Cookies"
      title="Política de cookies"
      intro="Mostramos exatamente o que este site guarda no seu aparelho."
      sections={sections}
    />
  );
}