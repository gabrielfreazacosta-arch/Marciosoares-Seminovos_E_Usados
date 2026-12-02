import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AvailabilityBadge } from "@/components/availability-badge";
import { ButtonLink } from "@/components/button-link";
import { Container } from "@/components/container";
import { ExternalLinkIcon, MailIcon, MapPinIcon, WhatsAppIcon } from "@/components/icons";
import { MobileContactBar } from "@/components/mobile-contact-bar";
import { VehicleGallery } from "@/components/vehicle-gallery";
import { formatKm, formatPrice, formatYears, vehicleTitle } from "@/lib/format";
import { CONTACT_EMAIL, buildMailtoUrl, buildWhatsAppUrl } from "@/lib/site";
import { CATEGORIES, FUELS, STEERINGS, TRANSMISSIONS, labelOf } from "@/lib/vehicle-options";
import { getPublishedVehicleBySlug } from "@/lib/vehicles";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

const SLUG_RE = /^[a-z0-9-]{1,120}$/;

async function loadVehicle(slug: string) {
  if (!SLUG_RE.test(slug)) return null;
  try {
    return await getPublishedVehicleBySlug(slug);
  } catch (error) {
    console.error("Erro ao carregar o veículo:", error);
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await loadVehicle(slug);
  if (!vehicle) return { title: "Veículo não encontrado" };

  const title = `${vehicleTitle(vehicle)} ${formatYears(vehicle)}`;
  return {
    title,
    description: `${title}, ${formatKm(vehicle.mileageKm)}, ${formatPrice(vehicle.priceCents)}. Veículo em Salvador, Bahia.`,
  };
}

export default async function VehiclePage({ params }: PageProps) {
  const { slug } = await params;
  const vehicle = await loadVehicle(slug);
  if (!vehicle) notFound();

  const title = vehicleTitle(vehicle);
  const years = formatYears(vehicle);
  const sold = vehicle.availability === "sold";
  const interestMessage = `Olá, Marcio! Vi o ${title} ${vehicle.modelYear} no seu site e gostaria de receber mais informações.`;
  const whatsappUrl = buildWhatsAppUrl(interestMessage);

  const specs: { label: string; value: string }[] = [
    { label: "Marca", value: vehicle.brand },
    { label: "Modelo", value: vehicle.model },
    { label: "Versão", value: vehicle.version ?? "" },
    { label: "Ano", value: years },
    { label: "Quilometragem", value: formatKm(vehicle.mileageKm) },
    { label: "Câmbio", value: labelOf(TRANSMISSIONS, vehicle.transmission) },
    { label: "Combustível", value: labelOf(FUELS, vehicle.fuel) },
    { label: "Cor", value: vehicle.color },
    { label: "Categoria", value: labelOf(CATEGORIES, vehicle.category) },
    { label: "Portas", value: vehicle.doors?.toString() ?? "" },
    { label: "Motor", value: vehicle.engine ?? "" },
    { label: "Direção", value: labelOf(STEERINGS, vehicle.steering) },
    { label: "Final da placa", value: vehicle.plateFinal?.toString() ?? "" },
    { label: "Aceita troca", value: vehicle.acceptsTrade ? "Sim" : "Não" },
  ].filter((spec) => spec.value !== "");

  return (
    <section className="py-10 sm:py-14">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
          <VehicleGallery images={vehicle.images.map((image) => ({ url: image.url, alt: `${title}, ${years}` }))} />

          <div className="lg:sticky lg:top-24 lg:self-start">
            <AvailabilityBadge availability={vehicle.availability} />
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-navy sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 text-base text-muted">
              {years} · {formatKm(vehicle.mileageKm)}
            </p>
            <p className="mt-5 font-display text-4xl font-extrabold text-navy">{formatPrice(vehicle.priceCents)}</p>
            <p className="mt-3 flex items-center gap-1.5 text-sm text-muted">
              <MapPinIcon className="h-4 w-4" />
              {vehicle.city}
            </p>

            {sold ? (
              <div className="mt-6 rounded-xl bg-surface p-4 text-sm text-muted">
                Este veículo já foi vendido. Veja outros disponíveis.
                <div className="mt-3">
                  <ButtonLink href="/veiculos" variant="primary" size="sm">Ver veículos</ButtonLink>
                </div>
              </div>
            ) : (
              <div className="mt-6 flex flex-col gap-3">
                {vehicle.availability === "reserved" ? (
                  <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                    Este veículo está reservado. Fale com o Marcio para saber se ainda há chance.
                  </p>
                ) : null}
                <ButtonLink href={whatsappUrl} external variant="whatsapp" className="w-full">
                  <WhatsAppIcon className="h-4 w-4" />
                  Chamar no WhatsApp
                </ButtonLink>
                {vehicle.olxUrl ? (
                  <ButtonLink href={vehicle.olxUrl} external variant="outline" className="w-full">
                    Ver este anúncio na OLX
                    <ExternalLinkIcon className="h-4 w-4" />
                  </ButtonLink>
                ) : null}                {CONTACT_EMAIL ? (
                  <ButtonLink
                    href={buildMailtoUrl(`Interesse no ${title} ${vehicle.modelYear}`, interestMessage)}
                    variant="outline"
                    className="w-full"
                  >
                    <MailIcon className="h-4 w-4" />
                    Perguntar por e-mail
                  </ButtonLink>
                ) : null}
                <p className="text-xs text-muted">A visita é combinada diretamente com o vendedor.</p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-xl font-bold text-navy">Ficha técnica</h2>
            <dl className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
              {specs.map((spec) => (
                <div key={spec.label} className="flex justify-between gap-4 px-5 py-3 text-sm">
                  <dt className="text-muted">{spec.label}</dt>
                  <dd className="text-right font-semibold text-navy">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="space-y-8">
            {vehicle.description ? (
              <div>
                <h2 className="font-display text-xl font-bold text-navy">Descrição</h2>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted">{vehicle.description}</p>
              </div>
            ) : null}

            {vehicle.features.length > 0 ? (
              <div>
                <h2 className="font-display text-xl font-bold text-navy">Opcionais</h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {vehicle.features.map((feature) => (
                    <li key={feature} className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-navy">
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </Container>
      {!sold ? <MobileContactBar price={formatPrice(vehicle.priceCents)} whatsappUrl={whatsappUrl} /> : null}
    </section>
  );
}