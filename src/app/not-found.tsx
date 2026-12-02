import type { Metadata } from "next";
import { ButtonLink } from "@/components/button-link";
import { Container } from "@/components/container";

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="py-24 sm:py-32">
      <Container className="text-center">
        <p className="font-display text-6xl font-extrabold tracking-tight text-navy sm:text-7xl">404</p>
        <h1 className="mt-4 font-display text-lg font-bold text-ink">Página não encontrada</h1>
        <p className="mt-2 text-sm text-muted">A página que você procura não existe ou foi removida.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" variant="primary" size="sm">
            Ir para o início
          </ButtonLink>
          <ButtonLink href="/veiculos" variant="outline" size="sm">
            Ver veículos
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}