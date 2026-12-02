import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/button-link";
import { CatalogShell } from "@/components/catalog-shell";
import { Container } from "@/components/container";
import { EmptyState } from "@/components/empty-state";
import { CloseIcon, WhatsAppIcon } from "@/components/icons";
import { PageBanner } from "@/components/page-banner";
import { Reveal } from "@/components/reveal";
import { VehicleCard } from "@/components/vehicle-card";
import { activeFilterChips, catalogHref, parseCatalogFilters } from "@/lib/catalog";
import { WHATSAPP_URL } from "@/lib/site";
import { listBrandFacetsSafe, searchPublishedVehiclesSafe } from "@/lib/vehicles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Veículos",
  description: "Veículos seminovos e usados à venda em Salvador, com atendimento direto do Marcio Soares.",
};

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function VeiculosPage({ searchParams }: PageProps) {
  const filters = parseCatalogFilters(await searchParams);
  const chips = activeFilterChips(filters);
  const [vehicles, brands] = await Promise.all([searchPublishedVehiclesSafe(filters), listBrandFacetsSafe()]);

  const noStockAtAll = vehicles.length === 0 && chips.length === 0;

  return (
    <>
      <PageBanner
        eyebrow="Estoque"
        title="Veículos disponíveis"
        description="Confira o que o Marcio Soares tem à venda em Salvador."
      />
      <section className="py-12 sm:py-16">
        <Container>
          {noStockAtAll ? (
            <EmptyState
              title="Novos veículos em breve"
              description="O estoque está sendo atualizado. Fale com o Marcio pelo WhatsApp para saber o que está disponível agora."
            >
              <ButtonLink href={WHATSAPP_URL} external variant="whatsapp">
                <WhatsAppIcon className="h-4 w-4" />
                Conversar no WhatsApp
              </ButtonLink>
            </EmptyState>
          ) : (
            <CatalogShell filters={filters} brands={brands} total={vehicles.length}>
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <p className="mr-2 text-sm font-semibold text-navy" aria-live="polite">
                  {vehicles.length} {vehicles.length === 1 ? "veículo encontrado" : "veículos encontrados"}
                </p>
                {chips.map((chip) => (
                  <Link
                    key={chip.param}
                    href={catalogHref(filters, chip.param)}
                    aria-label={`Remover filtro: ${chip.label}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-[#d7e8f5]"
                  >
                    {chip.label}
                    <CloseIcon className="h-3 w-3" />
                  </Link>
                ))}
                {chips.length > 0 ? (
                  <Link href="/veiculos" className="text-xs font-semibold text-muted underline-offset-4 hover:underline">
                    Limpar tudo
                  </Link>
                ) : null}
              </div>

              {vehicles.length === 0 ? (
                <EmptyState
                  title="Nenhum veículo encontrado"
                  description="Tente remover algum filtro ou pergunte ao Marcio pelo WhatsApp."
                >
                  <div className="flex flex-wrap justify-center gap-3">
                    <ButtonLink href="/veiculos" variant="outline" size="sm">
                      Limpar filtros
                    </ButtonLink>
                    <ButtonLink href={WHATSAPP_URL} external variant="whatsapp" size="sm">
                      <WhatsAppIcon className="h-4 w-4" />
                      WhatsApp
                    </ButtonLink>
                  </div>
                </EmptyState>
              ) : (
                <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {vehicles.map((vehicle, index) => (
                    <li key={vehicle.id}>
                      <Reveal delay={Math.min(index, 5) * 60} className="h-full">
                        <VehicleCard vehicle={vehicle} />
                      </Reveal>
                    </li>
                  ))}
                </ul>
              )}
            </CatalogShell>
          )}
        </Container>
      </section>
    </>
  );
}