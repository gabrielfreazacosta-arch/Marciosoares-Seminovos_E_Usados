import Link from "next/link";
import { AvailabilityBadge } from "@/components/availability-badge";
import { CardImage } from "@/components/card-image";
import { CarIcon } from "@/components/icons";
import { formatKm, formatPrice, formatYears, vehicleTitle } from "@/lib/format";
import { FUELS, TRANSMISSIONS, labelOf } from "@/lib/vehicle-options";
import type { Vehicle } from "@/lib/vehicles";

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const title = vehicleTitle(vehicle);
  const sold = vehicle.availability === "sold";

  // A capa vem primeiro; as outras fotos seguem na ordem definida no painel.
  const urls = vehicle.coverUrl
    ? [vehicle.coverUrl, ...vehicle.images.map((image) => image.url).filter((url) => url !== vehicle.coverUrl)]
    : [];

  return (
    <Link
      href={`/veiculos/${vehicle.slug}`}
      className="group block overflow-hidden rounded-2xl border border-line bg-white transition-shadow duration-300 hover:shadow-[0_16px_32px_-16px_rgba(18,57,90,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
        {urls.length > 0 ? (
          <CardImage urls={urls} alt={`${title}, ${formatYears(vehicle)}`} grayscale={sold} />
        ) : (
          <div className="grid h-full place-items-center text-muted">
            <CarIcon className="h-10 w-10" />
          </div>
        )}
        <div className="absolute left-3 top-3">
          <AvailabilityBadge availability={vehicle.availability} />
        </div>
        {vehicle.olxUrl ? (
          <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-navy">
            Também na OLX
          </span>
        ) : null}
      </div>

      <div className="p-5">
        <h3 className="font-display text-base font-bold leading-snug text-navy">{title}</h3>
        <p className="mt-1.5 text-sm text-muted">
          {formatYears(vehicle)} · {formatKm(vehicle.mileageKm)}
        </p>
        <p className="text-sm text-muted">
          {labelOf(TRANSMISSIONS, vehicle.transmission)} · {labelOf(FUELS, vehicle.fuel)}
        </p>
        <p className="mt-4 font-display text-xl font-extrabold text-navy">{formatPrice(vehicle.priceCents)}</p>
      </div>
    </Link>
  );
}