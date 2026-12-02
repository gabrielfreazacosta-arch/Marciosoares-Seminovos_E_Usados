import Image from "next/image";
import type { CSSProperties } from "react";
import { ButtonLink } from "@/components/button-link";
import { Container } from "@/components/container";
import { MapPinIcon, SearchIcon, WhatsAppIcon } from "@/components/icons";
import { WHATSAPP_URL } from "@/lib/site";

function delay(ms: number): CSSProperties {
  return { "--hero-delay": `${ms}ms` } as CSSProperties;
}

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[34rem] items-end overflow-hidden bg-gradient-to-br from-navy to-ink text-white lg:min-h-[min(44rem,calc(100svh-4.5rem))]"
    >
      {/* Coloque a foto original em public/images/hero.jpg. Sem o arquivo, o degradê azul aparece no lugar. */}
      <Image
        src="/images/hero.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="hero-image -z-20 object-cover object-[center_70%]"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#0d1b29]/40 sm:bg-transparent" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0d1b29]/90 via-[#0d1b29]/55 to-[#0d1b29]/10"
      />

      <Container className="pb-16 pt-24 sm:pb-24">
        <div className="max-w-[34rem]">
          <p
            style={delay(100)}
            className="hero-rise inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] backdrop-blur-sm"
          >
            <MapPinIcon className="h-3.5 w-3.5" />
            Seminovos em Salvador
          </p>

          <h1
            id="hero-title"
            style={delay(220)}
            className="hero-rise mt-5 font-display text-[2.5rem] font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.5rem]"
          >
            Seu próximo carro está mais perto do que você imagina.
          </h1>

          <p style={delay(340)} className="hero-rise mt-5 max-w-md text-base leading-relaxed text-white/90 sm:text-lg">
            Encontre veículos selecionados, confira todos os detalhes e negocie diretamente com o Marcio Soares.
          </p>

          <div style={delay(460)} className="hero-rise mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/veiculos" variant="primary">
              <SearchIcon className="h-4 w-4" />
              Ver veículos disponíveis
            </ButtonLink>
            <ButtonLink href={WHATSAPP_URL} external variant="glass">
              <WhatsAppIcon className="h-4 w-4" />
              Conversar no WhatsApp
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}