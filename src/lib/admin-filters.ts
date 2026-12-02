import { AVAILABILITIES, STATUSES, isOption, type Availability, type Status } from "@/lib/vehicle-options";

export type AdminSort =
  | "created_desc"
  | "updated_desc"
  | "price_asc"
  | "price_desc"
  | "year_desc"
  | "km_asc"
  | "brand_asc";

export type AdminFilters = {
  q: string;
  status: "" | Status;
  availability: "" | Availability;
  noPhotos: boolean;
  sort: AdminSort;
};

export const ADMIN_SORT_OPTIONS = [
  { value: "created_desc", label: "Mais recentes" },
  { value: "updated_desc", label: "Atualizados por último" },
  { value: "price_asc", label: "Menor preço" },
  { value: "price_desc", label: "Maior preço" },
  { value: "year_desc", label: "Mais novos (ano)" },
  { value: "km_asc", label: "Menor quilometragem" },
  { value: "brand_asc", label: "Marca (A a Z)" },
] as const;

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").trim();
}

/** Lê a URL do painel com segurança: valor desconhecido vira "sem filtro". */
export function parseAdminFilters(params: RawParams): AdminFilters {
  const status = first(params.situacao);
  const availability = first(params.disp);
  const sort = first(params.ordem);

  return {
    q: first(params.q).slice(0, 60),
    status: isOption(STATUSES, status) ? status : "",
    availability: isOption(AVAILABILITIES, availability) ? availability : "",
    noPhotos: first(params.semfotos) === "1",
    sort: ADMIN_SORT_OPTIONS.some((option) => option.value === sort) ? (sort as AdminSort) : "created_desc",
  };
}

/** Verdadeiro quando há algum filtro ativo (a ordenação não conta). */
export function hasAdminFilters(filters: AdminFilters): boolean {
  return Boolean(filters.q || filters.status || filters.availability || filters.noPhotos);
}