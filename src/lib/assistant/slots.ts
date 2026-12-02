import { DEFAULT_FILTERS, type CatalogFilters } from "@/lib/catalog";
import { escapeRegExp, hasStem, hasWord } from "@/lib/assistant/text";
import type { AssistantContext, Slots } from "@/lib/assistant/types";
import { formatPrice } from "@/lib/format";
import { CATEGORIES, FUELS, isOption, labelOf } from "@/lib/vehicle-options";

export type KnownTerm = { norm: string; label: string };
export type KnownTerms = { brands: KnownTerm[]; models: KnownTerm[] };

export const COLOR_TABLE: readonly { stem: string; label: string; words: readonly string[] }[] = [
  { stem: "pret", label: "preto", words: ["preto", "preta", "pretos", "pretas", "pretinho", "pretinha"] },
  { stem: "branc", label: "branco", words: ["branco", "branca", "brancos", "brancas", "branquinho", "branquinha"] },
  { stem: "prat", label: "prata", words: ["prata", "pratas", "prateado", "prateada", "pratinha"] },
  { stem: "cinza", label: "cinza", words: ["cinza", "cinzas", "chumbo"] },
  { stem: "vermelh", label: "vermelho", words: ["vermelho", "vermelha", "vermelhos", "vermelhas"] },
  { stem: "azul", label: "azul", words: ["azul", "azuis"] },
  { stem: "verde", label: "verde", words: ["verde", "verdes"] },
  { stem: "marrom", label: "marrom", words: ["marrom", "marrons"] },
  { stem: "bege", label: "bege", words: ["bege", "beges"] },
  { stem: "dourad", label: "dourado", words: ["dourado", "dourada"] },
  { stem: "laranja", label: "laranja", words: ["laranja", "laranjas"] },
  { stem: "amarel", label: "amarelo", words: ["amarelo", "amarela", "amarelos", "amarelas"] },
  { stem: "vinho", label: "vinho", words: ["vinho"] },
];

export const DROP_ORDER: readonly (keyof Slots)[] = [
  "color",
  "kmMax",
  "yearMin",
  "fuel",
  "category",
  "transmission",
  "query",
  "priceMax",
];

export function emptySlots(): Slots {
  return { priceMax: null, transmission: "", category: "", fuel: "", yearMin: null, kmMax: null, query: "", color: "", sort: "" };
}

export function emptyContext(): AssistantContext {
  return { slots: emptySlots(), turns: 0, offset: 0, shown: [] };
}

export function isSlotSet(slots: Slots, key: keyof Slots): boolean {
  const value = slots[key];
  return value !== null && value !== "";
}

export function hasSlots(slots: Slots): boolean {
  return (Object.keys(slots) as (keyof Slots)[]).some((key) => isSlotSet(slots, key));
}

export function clearSlot(slots: Slots, key: keyof Slots): Slots {
  return { ...slots, [key]: emptySlots()[key] };
}

export function mergeSlots(previous: Slots, found: Partial<Slots>): Slots {
  const next: Slots = { ...previous };
  for (const key of Object.keys(found) as (keyof Slots)[]) {
    const value = found[key];
    if (value !== undefined) (next as Record<string, unknown>)[key] = value;
  }
  return next;
}

export function slotsToFilters(slots: Slots): CatalogFilters {
  return {
    ...DEFAULT_FILTERS,
    q: [slots.query, slots.color].filter(Boolean).join(" "),
    transmission: slots.transmission,
    fuel: slots.fuel,
    category: slots.category,
    priceMax: slots.priceMax,
    yearMin: slots.yearMin,
    kmMax: slots.kmMax,
    sort: slots.sort || "recent",
    onlyAvailable: true,
  };
}

export function describeSlots(slots: Slots): string {
  const parts: string[] = [];
  if (slots.query) parts.push(`busca por “${slots.query}”`);
  if (slots.category) parts.push(`tipo ${labelOf(CATEGORIES, slots.category)}`);
  if (slots.transmission) parts.push(slots.transmission === "manual" ? "câmbio manual" : "câmbio automático");
  if (slots.fuel) parts.push(`combustível ${labelOf(FUELS, slots.fuel)}`);
  if (slots.color) parts.push(`cor ${COLOR_TABLE.find((item) => item.stem === slots.color)?.label ?? slots.color}`);
  if (slots.priceMax !== null) parts.push(`orçamento até ${formatPrice(slots.priceMax * 100)}`);
  if (slots.yearMin !== null) parts.push(`ano a partir de ${slots.yearMin}`);
  if (slots.kmMax !== null) parts.push(`até ${new Intl.NumberFormat("pt-BR").format(slots.kmMax)} km`);
  return parts.join(", ");
}

export function describeSort(slots: Slots): string {
  if (slots.sort === "price_asc") return "do mais barato para o mais caro";
  if (slots.sort === "year_desc") return "do mais novo para o mais antigo";
  if (slots.sort === "km_asc") return "com menos quilometragem primeiro";
  return "";
}

function parseNumber(raw: string): number {
  if (/^\d{1,3}(\.\d{3})+$/.test(raw)) return Number(raw.replace(/\./g, ""));
  return Number(raw.replace(",", "."));
}

function looseTerm(norm: string): string {
  return escapeRegExp(norm).replace(/([a-z])(\d)/g, "$1\\s?$2");
}

function findTerm(text: string, terms: KnownTerm[]): KnownTerm | undefined {
  return terms.find((term) => new RegExp(`(^|\\s)${looseTerm(term.norm)}(?=\\s|$|[.,])`).test(text));
}

export function extractSlots(text: string, known: KnownTerms, currentYear: number): Partial<Slots> {
  const found: Partial<Slots> = {};
  let rest = text;

  const km = /(^|[^a-z0-9])(\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?)\s*(mil)?\s*km(?![a-z0-9])/.exec(rest);
  if (km) {
    const base = parseNumber(km[2]);
    const value = km[3] && base < 1000 ? base * 1000 : base;
    if (value >= 1000 && value <= 2_000_000) found.kmMax = Math.round(value);
    rest = rest.replace(km[0], " ");
  }

  const year = /(^|[^a-z0-9.,$])(19[9]\d|20[0-3]\d)(?!\d)(\s*(?:reais|real|mil|k)(?![a-z0-9]))?/.exec(rest);
  if (year && !year[3]) {
    const before = rest.slice(0, year.index + year[1].length).trimEnd();
    const value = Number(year[2]);
    if (!before.endsWith("r$") && value <= currentYear + 1) {
      found.yearMin = value;
      rest = rest.replace(year[0], " ");
    }
  }

  let best = 0;
  const money = /(^|[^a-z0-9])(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?)\s*(mil|k)?(?![a-z0-9])/g;
  for (const match of rest.matchAll(money)) {
    const base = parseNumber(match[2]);
    const value = match[3] ? base * 1000 : base;
    if (value >= 5000 && value <= 2_000_000) best = Math.max(best, Math.round(value));
  }

  if (best === 0) {
    const cue =
      /(^|\s)(?:ate|uns|umas|cerca de|por volta de|em torno de|mais ou menos|orcamento de|orcamento|maximo|no maximo|de ate)\s+(?:r\$\s*)?(\d{2,3})(?!\d)(?!\s*(?:portas|porta|anos|ano|cv|cavalos|km|mil|k|%))/.exec(
        rest,
      );
    if (cue) {
      const value = Number(cue[2]);
      if (value >= 10 && value <= 300) best = value * 1000;
    }
  }
  if (best > 0) found.priceMax = best;

  if (/(^|\s)(automat|automatiz|cvt)/.test(rest) || /(^|\s)aut(\s|$)/.test(rest)) found.transmission = "automatic";
  else if (/(^|\s)manual/.test(rest)) found.transmission = "manual";

  if (hasStem(rest, ["suv", "utilitario esportivo"])) found.category = "suv";
  else if (hasStem(rest, ["picape", "pickup", "pick up", "pick-up", "caminhonete"])) found.category = "pickup";
  else if (hasStem(rest, ["sedan", "seda"])) found.category = "sedan";
  else if (hasStem(rest, ["hatch"])) found.category = "hatch";
  else if (hasStem(rest, ["minivan"])) found.category = "minivan";
  else if (hasStem(rest, ["cupe", "coupe"])) found.category = "coupe";

  if (hasStem(rest, ["flex"])) found.fuel = "flex";
  else if (hasStem(rest, ["gasolina"])) found.fuel = "gasoline";
  else if (hasStem(rest, ["etanol", "alcool"])) found.fuel = "ethanol";
  else if (hasStem(rest, ["diesel"])) found.fuel = "diesel";
  else if (hasStem(rest, ["hibrid"])) found.fuel = "hybrid";
  else if (hasStem(rest, ["eletric"])) found.fuel = "electric";
  else if (hasWord(rest, ["gnv"])) found.fuel = "gnv";

  if (
    hasStem(rest, [
      "pouco rodad",
      "baixa km",
      "baixa quilometragem",
      "menos km",
      "rodou pouco",
      "poucos km",
      "pouca quilometragem",
      "menor quilometragem",
    ])
  ) {
    found.sort = "km_asc";
  } else if (hasStem(rest, ["novinh", "mais novo", "mais nova", "recente", "mais recentes"])) {
    found.sort = "year_desc";
  } else if (hasStem(rest, ["barat", "economic", "em conta", "menor preco", "acessivel", "menos caro", "preco baixo"])) {
    found.sort = "price_asc";
  }

  const color = COLOR_TABLE.find((item) => hasWord(rest, item.words));
  if (color) found.color = color.stem;

  const model = findTerm(rest, known.models);
  if (model) found.query = model.label;
  else {
    const brand = findTerm(rest, known.brands);
    if (brand) found.query = brand.label;
  }

  return found;
}

export function sanitizeContext(raw: unknown): AssistantContext {
  if (typeof raw !== "object" || raw === null) return emptyContext();

  const record = raw as Record<string, unknown>;
  const slots = (typeof record.slots === "object" && record.slots !== null ? record.slots : {}) as Record<string, unknown>;

  const int = (value: unknown, min: number, max: number): number | null =>
    typeof value === "number" && Number.isFinite(value) && value >= min && value <= max ? Math.trunc(value) : null;

  const category = typeof slots.category === "string" && isOption(CATEGORIES, slots.category) ? slots.category : "";
  const fuel = typeof slots.fuel === "string" && isOption(FUELS, slots.fuel) ? slots.fuel : "";
  const sort = slots.sort === "price_asc" || slots.sort === "year_desc" || slots.sort === "km_asc" ? slots.sort : "";
  const color =
    typeof slots.color === "string" && COLOR_TABLE.some((item) => item.stem === slots.color) ? slots.color : "";
  const shown = Array.isArray(record.shown)
    ? record.shown.filter((item): item is string => typeof item === "string" && /^[a-z0-9-]{1,120}$/.test(item)).slice(0, 3)
    : [];

  return {
    turns: int(record.turns, 0, 1000) ?? 0,
    offset: int(record.offset, 0, 500) ?? 0,
    shown,
    slots: {
      priceMax: int(slots.priceMax, 1000, 9_999_999),
      transmission: slots.transmission === "manual" || slots.transmission === "automatic" ? slots.transmission : "",
      category,
      fuel,
      yearMin: int(slots.yearMin, 1950, 2101),
      kmMax: int(slots.kmMax, 1000, 2_000_000),
      query: typeof slots.query === "string" ? slots.query.slice(0, 40) : "",
      color,
      sort,
    },
  };
}