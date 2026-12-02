import { ButtonLink } from "@/components/button-link";
import { Container } from "@/components/container";
import { EmptyState } from "@/components/empty-state";
import { FeaturedCarousel, type FeaturedSlide } from "@/components/featured-carousel";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { formatKm, formatPrice, formatYears, vehicleTitle } from "@/lib/format";
import { FUELS, TRANSMISSIONS, labelOf } from "@/lib/vehicle-options";
import { listPublishedVehiclesSafe } from "@/lib/vehicles";

export async function FeaturedVehicles() {
  // Vendidos não entram no destaque da home; continuam na lista de veículos com o selo "Vendido".
  const vehicles = (await listPublishedVehiclesSafe(8)).filter((vehicle) => vehicle.availability !== "sold");

  const slides: FeaturedSlide[] = vehicles.map((vehicle) => {
    const title = vehicleTitle(vehicle);
    return {
      id: vehicle.id,
      slug: vehicle.slug,
      title,
      subtitle: `${formatYears(vehicle)} · ${formatKm(vehicle.mileageKm)}`,
      specs: [labelOf(TRANSMISSIONS, vehicle.transmission), labelOf(FUELS, vehicle.fuel), vehicle.color]
        .filter(Boolean)
        .join(" · "),
      price: formatPrice(vehicle.priceCents),
      imageUrl: vehicle.coverUrl,
      imageAlt: `${title}, ${formatYears(vehicle)}`,
      availability: vehicle.availability,
      olxUrl: vehicle.olxUrl,
    };
  });

  return (
    <section aria-labelledby="destaques-title" className="bg-white py-16 sm:py-20">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Estoque" title="Veículos em destaque" id="destaques-title" />
        </Reveal>

        {slides.length === 0 ? (
          <Reveal delay={80}>
            <div className="mt-8">
              <EmptyState
                title="Novos veículos em breve"
                description="O estoque está sendo atualizado. Fale com o Marcio pelo WhatsApp para saber o que está disponível agora."
              />
            </div>
          </Reveal>
        ) : (
          <>
            <Reveal delay={80}>
              <div className="mt-8">
                <FeaturedCarousel slides={slides} />
              </div>
            </Reveal>
            <div className="mt-10 flex justify-center">
              <ButtonLink href="/veiculos" variant="outline">
                Ver todos os veículos
              </ButtonLink>
            </div>
          </>
        )}
      </Container>
    </section>
  );
}