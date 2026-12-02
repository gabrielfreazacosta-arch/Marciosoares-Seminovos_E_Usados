const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});
const numberFormatter = new Intl.NumberFormat("pt-BR");

export function formatPrice(priceCents: number): string {
  return priceFormatter.format(priceCents / 100);
}

export function formatKm(km: number): string {
  return `${numberFormatter.format(km)} km`;
}

export function vehicleTitle(vehicle: { brand: string; model: string; version: string | null }): string {
  return [vehicle.brand, vehicle.model, vehicle.version].filter(Boolean).join(" ");
}

export function formatYears(vehicle: { manufactureYear: number; modelYear: number }): string {
  return vehicle.manufactureYear === vehicle.modelYear
    ? String(vehicle.modelYear)
    : `${vehicle.manufactureYear}/${vehicle.modelYear}`;
}