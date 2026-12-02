import { Container } from "@/components/container";
import { UserIcon } from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { SITE } from "@/lib/site";

export function About() {
  return (
    <section aria-labelledby="sobre-title" className="bg-surface py-16 sm:py-20">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal>
            <SectionHeading eyebrow="Sobre" title="Uma revenda independente em Salvador." id="sobre-title" />
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted">
              Marcio Soares Seminovos e Usados é uma revenda independente de veículos seminovos e usados em Salvador. O atendimento e a
              negociação são feitos diretamente com {SITE.owner}, de forma simples e transparente.
            </p>
          </Reveal>

          <Reveal delay={100}>
            <div className="rounded-3xl bg-navy p-7 text-white shadow-[0_20px_40px_-16px_rgba(18,57,90,0.55)] sm:p-8">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15">
                <UserIcon className="h-5 w-5" />
              </span>
              <p className="mt-10 text-[11px] font-bold uppercase tracking-[0.16em] text-white/70">
                Atendimento e negociação
              </p>
              <p className="mt-1 font-display text-2xl font-bold">{SITE.owner}</p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/80">
                Responsável por apresentar os veículos, tirar dúvidas e conduzir a negociação com você.
              </p>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}