import { Container } from "@/components/container";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { CONTACT_EMAIL } from "@/lib/site";

const FAQ_ITEMS: readonly { question: string; answer: string }[] = [
  {
    question: "Preciso fazer cadastro para ver os carros?",
    answer:
      "Não. Você navega pelo site, confere fotos, preço e informações e conversa direto com o vendedor, sem cadastro.",
  },
  {
    question: "Como faço para ver um carro pessoalmente?",
    answer:
      "Entre em contato com o Marcio pelo WhatsApp. A visita é combinada diretamente com ele, incluindo horário e local.",
  },
  {
    question: "Como sei se o carro ainda está disponível?",
    answer:
      "Cada anúncio mostra a situação do veículo: Disponível, Reservado ou Vendido. Se tiver dúvida, confirme com o Marcio pelo WhatsApp.",
  },
  {
    question: "O que significa “Reservado”?",
    answer:
      "Significa que o vendedor marcou o veículo como reservado. Pergunte ao Marcio pelo WhatsApp se ainda há chance de negócio.",
  },
  {
    question: "O carro também está anunciado na OLX?",
    answer:
      "Quando o veículo tem anúncio na OLX, a página dele mostra o botão “Ver este anúncio na OLX”. Se o botão não aparece, o carro não tem link de anúncio cadastrado no site.",
  },
  {
    question: "Aceita troca? E as formas de pagamento?",
    answer:
      "A ficha técnica de cada carro indica se ele aceita troca. As condições de pagamento e os demais detalhes são combinados diretamente com o Marcio, pelo WhatsApp.",
  },
  {
    question: "Como ter certeza de que estou falando com o Marcio Soares?",
    answer: `O contato oficial que aparece neste site é o WhatsApp (71) 98819-1956${
      CONTACT_EMAIL ? ` e o e-mail ${CONTACT_EMAIL}` : ""
    }. Use sempre os botões do site ou confira se o número da conversa é esse.`,
  },
];

export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="bg-white py-16 sm:py-20">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Dúvidas" title="Perguntas frequentes" id="faq-title" />
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-8 max-w-3xl divide-y divide-line rounded-2xl border border-line bg-white">
            {FAQ_ITEMS.map((item) => (
              <details key={item.question} className="group px-5 py-4 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg text-left font-display text-base font-bold text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>
                <p className="faq-body mt-3 text-sm leading-relaxed text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}