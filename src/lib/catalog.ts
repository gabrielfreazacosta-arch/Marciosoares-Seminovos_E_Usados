import { CATEGORIES, FUELS, isOption, labelOf, type Category, type Fuel } from "@/lib/vehicle-options";

export type CatalogSort = "recent" | "price_asc" | "price_desc" | "year_desc" | "km_asc";
export type CatalogTransmission = "" | "manual" | "automatic";

export type CatalogFilters = {
  q: string;
  brand: string;
  transmission: CatalogTransmission;
  fuel: "" | Fuel;
  category: "" | Category;
  priceMax: number | null;
  yearMin: number | null;
  kmMax: number | null;
  onlyAvailable: boolean;
  sort: CatalogSort;
};

export const DEFAULT_FILTERS: CatalogFilters = {
  q: "",
  brand: "",
  transmission: "",
  fuel: "",
  category: "",
  priceMax: null,
  yearMin: null,
  kmMax: null,
  onlyAvailable: false,
  sort: "recent",
};

export const SORT_OPTIONS = [
  { value: "recent", label: "Mais relevantes" },
  { value: "price_asc", label: "Menor preço" },
  { value: "price_desc", label: "Maior preço" },
  { value: "year_desc", label: "Mais novos" },
  { value: "km_asc", label: "Menor quilometragem" },
] as const;

export const PRICE_MAX_OPTIONS = [30000, 40000, 50000, 60000, 80000, 100000] as const;
export const KM_MAX_OPTIONS = [30000, 60000, 90000, 120000] as const;
/** "A partir de" = ano atual menos cada valor. */
export const YEAR_OFFSETS = [1, 3, 5, 8, 10, 15] as const;

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").trim();
}

function boundedInt(raw: string, min: number, max: number): number | null {
  if (!/^\d{1,9}$/.test(raw)) return null;
  const value = Number(raw);
  return value >= min && value <= max ? value : null;
}

/** Lê a URL com segurança: qualquer valor fora do esperado vira "sem filtro". */
export function parseCatalogFilters(params: RawParams): CatalogFilters {
  const transmission = first(params.cambio);
  const fuel = first(params.combustivel);
  const category = first(params.categoria);
  const sort = first(params.ordem);

  return {
    q: first(params.q).slice(0, 60),
    brand: first(params.marca).slice(0, 40),
    transmission: transmission === "manual" || transmission === "automatic" ? transmission : "",
    fuel: isOption(FUELS, fuel) ? fuel : "",
    category: isOption(CATEGORIES, category) ? category : "",
    priceMax: boundedInt(first(params.preco), 1000, 9_999_999),
    yearMin: boundedInt(first(params.ano), 1950, 2101),
    kmMax: boundedInt(first(params.km), 1000, 2_000_000),
    onlyAvailable: first(params.disponiveis) === "1",
    sort: SORT_OPTIONS.some((option) => option.value === sort) ? (sort as CatalogSort) : "recent",
  };
}

/** Só grava na URL o que foge do padrão, para os links ficarem curtos. */
export function filtersToSearchParams(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.brand) params.set("marca", filters.brand);
  if (filters.transmission) params.set("cambio", filters.transmission);
  if (filters.fuel) params.set("combustivel", filters.fuel);
  if (filters.category) params.set("categoria", filters.category);
  if (filters.priceMax !== null) params.set("preco", String(filters.priceMax));
  if (filters.yearMin !== null) params.set("ano", String(filters.yearMin));
  if (filters.kmMax !== null) params.set("km", String(filters.kmMax));
  if (filters.onlyAvailable) params.set("disponiveis", "1");
  if (filters.sort !== "recent") params.set("ordem", filters.sort);
  return params;
}

export function catalogHref(filters: CatalogFilters, without?: string): string {
  const params = filtersToSearchParams(filters);
  if (without) params.delete(without);
  const query = params.toString();
  return query ? `/veiculos?${query}` : "/veiculos";
}

function formatThousands(value: number): string {
  return value % 1000 === 0 ? `${value / 1000} mil` : new Intl.NumberFormat("pt-BR").format(value);
}

export type FilterChip = { param: string; label: string };

export function activeFilterChips(filters: CatalogFilters): FilterChip[] {
  const chips: FilterChip[] = [];
  if (filters.q) chips.push({ param: "q", label: `Busca: ${filters.q}` });
  if (filters.brand) chips.push({ param: "marca", label: filters.brand });
  if (filters.transmission) {
    chips.push({ param: "cambio", label: filters.transmission === "manual" ? "Manual" : "Automático" });
  }
  if (filters.fuel) chips.push({ param: "combustivel", label: labelOf(FUELS, filters.fuel) });
  if (filters.category) chips.push({ param: "categoria", label: labelOf(CATEGORIES, filters.category) });
  if (filters.priceMax !== null) chips.push({ param: "preco", label: `Até R$ ${formatThousands(filters.priceMax)}` });
  if (filters.yearMin !== null) chips.push({ param: "ano", label: `A partir de ${filters.yearMin}` });
  if (filters.kmMax !== null) chips.push({ param: "km", label: `Até ${formatThousands(filters.kmMax)} km` });
  if (filters.onlyAvailable) chips.push({ param: "disponiveis", label: "Só disponíveis" });
  return chips;
}