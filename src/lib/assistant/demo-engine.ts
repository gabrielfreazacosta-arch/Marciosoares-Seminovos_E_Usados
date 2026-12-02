import { catalogHref, type CatalogFilters } from "@/lib/catalog";
import {
  KEYWORDS,
  RESPONSES,
  VOCAB,
  contactText,
  isFiller,
  isKnownWord,
  matches,
} from "@/lib/assistant/knowledge";
import {
  DROP_ORDER,
  clearSlot,
  describeSlots,
  describeSort,
  emptyContext,
  emptySlots,
  extractSlots,
  hasSlots,
  isSlotSet,
  mergeSlots,
  slotsToFilters,
  type KnownTerms,
} from "@/lib/assistant/slots";
import { correctTokens, expandSlang, hasWord, normalize, replaceNumberWords } from "@/lib/assistant/text";
import type {
  AssistantContext,
  AssistantEngine,
  AssistantInput,
  AssistantReply,
  Slots,
  VehicleSuggestion,
} from "@/lib/assistant/types";
import { formatKm, formatPrice, formatYears, vehicleTitle } from "@/lib/format";
import { SITE, buildWhatsAppUrl } from "@/lib/site";
import { FUELS, TRANSMISSIONS, labelOf } from "@/lib/vehicle-options";
import { listPublishedVehiclesSafe, searchPublishedVehicles, type Vehicle } from "@/lib/vehicles";

const MAX_TURNS = 30;
const PAGE_SIZE = 3;

const DROP_LABELS: Record<keyof Slots, string> = {
  kmMax: "o limite de quilometragem",
  yearMin: "o ano mínimo",
  fuel: "o combustível",
  category: "o tipo de carro",
  transmission: "o câmbio",
  query: "a marca ou o modelo",
  color: "a cor",
  priceMax: "o limite de preço",
  sort: "a ordem",
};

function starterReplies(): string[] {
  return ["Até R$ 40 mil", "Automáticos", "SUV", "Como funciona?", "Falar com o Marcio"];
}

function followUpReplies(slots: Slots, hasMore: boolean): string[] {
  const chips: string[] = [];
  if (hasMore) chips.push("Mostrar mais");
  if (slots.priceMax === null) chips.push("Até R$ 40 mil", "Até R$ 60 mil");
  else if (!slots.transmission) chips.push("Só automáticos", "Só manuais");
  else if (!slots.category) chips.push("SUV", "Hatch", "Sedã");
  chips.push("Falar com o Marcio", "Recomeçar");
  return chips;
}

function handoffFor(slots: Slots): string {
  const criteria = describeSlots(slots);
  if (!criteria) return buildWhatsAppUrl();
  return buildWhatsAppUrl(
    `Olá, Marcio! Vim pelo site ${SITE.name}, conversei com o assistente e estou procurando um carro com ${criteria}. Pode me ajudar?`,
  );
}

function toSuggestion(vehicle: Vehicle): VehicleSuggestion {
  return {
    id: vehicle.id,
    slug: vehicle.slug,
    title: vehicleTitle(vehicle),
    subtitle: `${formatYears(vehicle)} · ${formatKm(vehicle.mileageKm)}`,
    price: formatPrice(vehicle.priceCents),
    imageUrl: vehicle.coverUrl,
    availability: vehicle.availability,
    href: `/veiculos/${vehicle.slug}`,
  };
}

type BuildParts = {
  text: string;
  context: AssistantContext;
  vehicles?: VehicleSuggestion[];
  quickReplies?: string[];
  listHref?: string | null;
  handoff?: boolean;
  handoffUrl?: string;
  handoffSlots?: Slots;
};

function build(parts: BuildParts): AssistantReply {
  return {
    mode: "demo",
    text: parts.text,
    vehicles: parts.vehicles ?? [],
    quickReplies: parts.quickReplies ?? starterReplies(),
    listHref: parts.listHref ?? null,
    handoffUrl: parts.handoffUrl ?? (parts.handoff ? handoffFor(parts.handoffSlots ?? parts.context.slots) : null),
    context: parts.context,
  };
}

async function safeSearch(filters: CatalogFilters): Promise<Vehicle[] | null> {
  try {
    return await searchPublishedVehicles(filters);
  } catch (error) {
    console.error("Assistente: falha ao consultar o estoque:", error);
    return null;
  }
}

function buildKnownTerms(stock: Vehicle[]): KnownTerms {
  const brands = new Map<string, string>();
  const models = new Map<string, string>();

  for (const vehicle of stock) {
    const brand = normalize(vehicle.brand);
    const model = normalize(vehicle.model);
    if (brand) brands.set(brand, vehicle.brand);
    if (model) models.set(model, vehicle.model);
    const firstWord = model.split(" ")[0];
    if (firstWord.length >= 2) models.set(firstWord, vehicle.model.split(" ")[0]);
  }

  return {
    brands: Array.from(brands, ([norm, label]) => ({ norm, label })),
    models: Array.from(models, ([norm, label]) => ({ norm, label })),
  };
}

function singleNames(known: KnownTerms): string[] {
  const names = new Set<string>();
  for (const term of [...known.brands, ...known.models]) {
    for (const part of term.norm.split(" ")) if (/^[a-z]+$/.test(part) && part.length >= 4) names.add(part);
  }
  return Array.from(names);
}

function infoFor(text: string): string | null {
  if (matches(text, KEYWORDS.reservation)) return RESPONSES.reservation;
  if (matches(text, KEYWORDS.payment)) return RESPONSES.payment;
  if (matches(text, KEYWORDS.warranty)) return RESPONSES.warranty;
  if (matches(text, KEYWORDS.inspection)) return RESPONSES.inspection;
  if (matches(text, KEYWORDS.discount)) return RESPONSES.discount;
  if (matches(text, KEYWORDS.documents)) return RESPONSES.documents;
  if (matches(text, KEYWORDS.trade)) return RESPONSES.trade;
  if (matches(text, KEYWORDS.visit)) return RESPONSES.visit;
  if (matches(text, KEYWORDS.location)) return RESPONSES.location;
  if (matches(text, KEYWORDS.olx)) return RESPONSES.olx;
  if (matches(text, KEYWORDS.features)) return RESPONSES.features;
  if (matches(text, KEYWORDS.contact)) return contactText();
  if (matches(text, KEYWORDS.howItWorks)) return RESPONSES.howItWorks;
  if (matches(text, KEYWORDS.about)) return RESPONSES.about;
  return null;
}

function leftoverTerms(text: string, known: KnownTerms): string[] {
  const knownTokens = new Set<string>();
  for (const term of [...known.brands, ...known.models]) for (const part of term.norm.split(" ")) knownTokens.add(part);

  return text
    .split(" ")
    .filter((token) => /^[a-z0-9-]{2,20}$/.test(token))
    .filter((token) => !/^\d/.test(token) && !isFiller(token) && !isKnownWord(token) && !knownTokens.has(token));
}

type DetailPick = { vehicle: Vehicle } | { ask: true } | null;

function pickDetail(text: string, shown: string[], stock: Vehicle[]): DetailPick {
  if (shown.length === 0) return null;
  const tokenCount = text.split(" ").length;
  if (tokenCount > 10 || /(^|\s)(meu|minha)\s+primeir/.test(text)) return null;

  let index: number | null = null;
  if (/(^|\s)primeir[oa](\s|$)/.test(text)) index = 0;
  else if (/(^|\s)segund[oa](\s|$)/.test(text)) index = 1;
  else if (/(^|\s)terceir[oa](\s|$)/.test(text)) index = 2;
  else if (/(^|\s)ultim[oa](\s|$)/.test(text)) index = shown.length - 1;
  else if (/(^|\s)(esse|essa|este|desse|dessa|dele|nele)(\s|$)/.test(text)) {
    if (shown.length > 1) return { ask: true };
    index = 0;
  }

  if (index === null || index >= shown.length) return null;
  const vehicle = stock.find((item) => item.slug === shown[index]);
  return vehicle ? { vehicle } : null;
}

function detailReply(vehicle: Vehicle, context: AssistantContext): AssistantReply {
  const parts = [
    `${vehicleTitle(vehicle)}, ${formatYears(vehicle)}`,
    formatKm(vehicle.mileageKm),
    labelOf(TRANSMISSIONS, vehicle.transmission).toLowerCase(),
    labelOf(FUELS, vehicle.fuel).toLowerCase(),
    `cor ${vehicle.color.toLowerCase()}`,
  ];
  const title = vehicleTitle(vehicle);
  return build({
    text: `${parts.join(", ")}. Preço: ${formatPrice(vehicle.priceCents)}. Na página dele você vê todas as fotos e informações.`,
    context,
    vehicles: [toSuggestion(vehicle)],
    quickReplies: ["Falar com o Marcio", "Mostrar mais", "Recomeçar"],
    handoffUrl: buildWhatsAppUrl(
      `Olá, Marcio! Vi o ${title} ${vehicle.modelYear} no site ${SITE.name}, conversei com o assistente e gostaria de mais informações.`,
    ),
  });
}

function resultsText(total: number, offset: number, shown: number, criteria: string, sortText: string): string {
  if (offset > 0) {
    return `Veja mais ${shown === 1 ? "um carro" : `${shown} carros`}:`;
  }
  const noun = total === 1 ? "carro disponível" : "carros disponíveis";
  const head = criteria ? `Com ${criteria}, encontrei ${total} ${noun} agora` : `Encontrei ${total} ${noun} agora`;
  const order = sortText && total > 1 ? `, ${sortText}` : "";
  return `${head}${order}. ${shown < total ? `Estes são os ${shown} primeiros:` : "Veja:"}`;
}

type SearchParams = {
  found: Partial<Slots>;
  context: AssistantContext;
  stock: Vehicle[];
  info: string | null;
  more: boolean;
  fresh: boolean;
};

type Relaxed = {
  vehicles: Vehicle[];
  slots: Slots;
  dropped: (keyof Slots)[];
  filters: CatalogFilters;
};

function relaxedFilters(slots: Slots, dropped: (keyof Slots)[]): CatalogFilters {
  const base = slotsToFilters(slots);
  return dropped.includes("priceMax") ? { ...base, sort: "price_asc" } : base;
}

async function relax(slots: Slots, found: Partial<Slots>): Promise<Relaxed | null> {
  const budget = slots.priceMax;
  const hasOthers = DROP_ORDER.some((key) => key !== "priceMax" && isSlotSet(slots, key));
  if (budget !== null && hasOthers) {
    const reduced = clearSlot(slots, "priceMax");
    const filters = relaxedFilters(reduced, ["priceMax"]);
    const result = await safeSearch(filters);
    if (result && result.length > 0 && result[0].priceCents <= budget * 100 * 1.3) {
      return { vehicles: result, slots: reduced, dropped: ["priceMax"], filters };
    }
  }

  const keys = [
    ...DROP_ORDER.filter((key) => !(key in found)),
    ...DROP_ORDER.filter((key) => key in found),
  ].filter((key) => isSlotSet(slots, key));

  for (const key of keys) {
    const reduced = clearSlot(slots, key);
    const filters = relaxedFilters(reduced, [key]);
    const result = await safeSearch(filters);
    if (result && result.length > 0) return { vehicles: result, slots: reduced, dropped: [key], filters };
  }

  let cumulative = slots;
  const dropped: (keyof Slots)[] = [];
  for (const key of keys) {
    cumulative = clearSlot(cumulative, key);
    dropped.push(key);
    const filters = relaxedFilters(cumulative, dropped);
    const result = await safeSearch(filters);
    if (result && result.length > 0) return { vehicles: result, slots: cumulative, dropped: [...dropped], filters };
  }

  return null;
}

function joinLabels(labels: string[]): string {
  if (labels.length <= 1) return labels.join("");
  return `${labels.slice(0, -1).join(", ")} e ${labels[labels.length - 1]}`;
}

async function searchReply({ found, context, stock, info, more, fresh }: SearchParams): Promise<AssistantReply> {
  const previousSlots = fresh ? emptySlots() : context.slots;
  const slots = mergeSlots(previousSlots, found);
  const extra = info ? `\n\n${info}` : "";
  const keepContext: AssistantContext = { slots: previousSlots, turns: context.turns, offset: 0, shown: [] };

  if (stock.length === 0) {
    return build({ text: RESPONSES.noStock + extra, context: keepContext, handoff: true, handoffSlots: slots });
  }

  let filters = slotsToFilters(slots);
  let vehicles = await safeSearch(filters);
  if (vehicles === null) {
    return build({ text: RESPONSES.stockError + extra, context: keepContext, handoff: true, handoffSlots: slots });
  }

  let usedSlots = slots;
  let dropped: (keyof Slots)[] = [];
  if (vehicles.length === 0 && hasSlots(slots)) {
    const relaxed = await relax(slots, found);
    if (relaxed) {
      vehicles = relaxed.vehicles;
      filters = relaxed.filters;
      usedSlots = relaxed.slots;
      dropped = relaxed.dropped;
    }
  }

  const criteria = describeSlots(slots);
  const persisted = dropped.length >= 2 ? usedSlots : slots;
  const onlyQuery = !(Object.keys(slots) as (keyof Slots)[]).some(
    (key) => key !== "query" && key !== "sort" && isSlotSet(slots, key),
  );

  if (vehicles.length === 0) {
    const text = criteria
      ? `Não encontrei carros disponíveis com ${criteria} agora. Você pode mudar algum critério ou perguntar ao Marcio pelo WhatsApp.`
      : "Não encontrei carros disponíveis agora. Pergunte ao Marcio pelo WhatsApp.";
    return build({
      text: text + extra,
      context: keepContext,
      quickReplies: ["Recomeçar", "Falar com o Marcio"],
      handoff: true,
      handoffSlots: slots,
    });
  }

  const total = vehicles.length;
  const offset = more ? context.offset + PAGE_SIZE : 0;

  if (more && offset >= total) {
    return build({
      text: RESPONSES.moreDone,
      context: { slots: persisted, turns: context.turns, offset: context.offset, shown: context.shown },
      quickReplies: ["Recomeçar", "Falar com o Marcio"],
      handoff: true,
    });
  }

  const page = vehicles.slice(offset, offset + PAGE_SIZE);
  const hasMore = offset + page.length < total;
  let text: string;

  if (dropped.length === 1 && dropped[0] === "query" && onlyQuery) {
    text = `Não encontrei “${slots.query}” no estoque agora. Veja o que tenho disponível:`;
  } else if (dropped.length > 0) {
    const labels = joinLabels(dropped.map((key) => DROP_LABELS[key]));
    const noun = total === 1 ? "carro" : "carros";
    const tail = dropped.includes("priceMax")
      ? "os mais baratos que tenho hoje são:"
      : `encontrei ${total} ${noun}. ${page.length < total ? `Estes são os ${page.length} primeiros:` : "Veja:"}`;
    text = `Com ${criteria} não encontrei nada disponível agora. Sem ${labels}, ${tail}`;
  } else {
    text = resultsText(total, offset, page.length, criteria, describeSort(slots));
  }

  return build({
    text: text + extra,
    context: { slots: persisted, turns: context.turns, offset, shown: page.map((item) => item.slug) },
    vehicles: page.map(toSuggestion),
    quickReplies: followUpReplies(persisted, hasMore),
    listHref: catalogHref(filters),
    handoff: true,
  });
}

async function demoReply(input: AssistantInput): Promise<AssistantReply> {
  const basic = replaceNumberWords(expandSlang(normalize(input.message)));
  const previous = input.context;

  if (matches(basic, KEYWORDS.reset)) {
    return build({ text: "Tudo certo, vamos recomeçar. O que você procura?", context: emptyContext() });
  }

  if (previous.turns >= MAX_TURNS) {
    return build({
      text: "Esta conversa ficou longa. Para continuar, fale direto com o Marcio pelo WhatsApp ou toque em Recomeçar.",
      context: previous,
      quickReplies: ["Recomeçar"],
      handoff: true,
    });
  }

  const context: AssistantContext = { ...previous, turns: previous.turns + 1 };
  const stock = await listPublishedVehiclesSafe(100);
  const known = buildKnownTerms(stock);
  const text = correctTokens(basic, VOCAB, singleNames(known));

  if (matches(text, KEYWORDS.identity)) {
    return build({ text: RESPONSES.identity, context });
  }

  const found = extractSlots(text, known, new Date().getFullYear());
  const foundAny = Object.keys(found).length > 0;
  const info = infoFor(text);

  if (info && !foundAny) {
    return build({ text: info, context, handoff: true });
  }

  if (!foundAny) {
    const detail = pickDetail(text, previous.shown, stock);
    if (detail && "vehicle" in detail) return detailReply(detail.vehicle, context);
    if (detail && "ask" in detail) {
      return build({ text: RESPONSES.askWhich, context, quickReplies: ["O primeiro", "O segundo", "O terceiro"] });
    }
  }

  const wantsMore = matches(text, KEYWORDS.more);
  const searched = hasSlots(previous.slots) || previous.shown.length > 0;
  if (wantsMore && !foundAny && searched) {
    return searchReply({ found: {}, context, stock, info, more: true, fresh: false });
  }

  const genericNoun = hasWord(text, ["carro", "carros", "veiculo", "veiculos"]);
  const requestVerb = /(^|\s)(quero|queria|procuro|procurando|preciso|busco|tem algo|tem carro|tem algum)(\s|$)/.test(text);
  const searchContext: AssistantContext =
    (genericNoun || requestVerb) && found.query === undefined && (context.slots.query || context.slots.color)
      ? { ...context, slots: { ...context.slots, query: "", color: "" } }
      : context;
  const modelChanged = found.query !== undefined && found.query !== context.slots.query;

  const searchSignal = foundAny || wantsMore || matches(text, KEYWORDS.search);
  const tokens = text.split(" ").filter(Boolean);
  const leftover = leftoverTerms(text, known);
  const social = matches(text, KEYWORDS.greeting) || matches(text, KEYWORDS.thanks) || matches(text, KEYWORDS.bye);

  if (!foundAny && leftover.length > 0 && leftover.length <= 2 && (searchSignal || (tokens.length <= 2 && !social))) {
    found.query = leftover.join(" ");
    return searchReply({ found, context, stock, info, more: false, fresh: found.query !== context.slots.query });
  }

  if (searchSignal) {
    const foundCount = Object.keys(found).length;
    const fresh =
      modelChanged || (requestVerb && (foundCount === 0 || foundCount >= 2)) || (foundCount >= 1 && social && requestVerb);
    return searchReply({ found, context: searchContext, stock, info, more: false, fresh });
  }

  if (matches(text, KEYWORDS.greeting)) return build({ text: RESPONSES.greeting, context });
  if (matches(text, KEYWORDS.thanks)) {
    return build({ text: RESPONSES.thanks, context, quickReplies: followUpReplies(context.slots, false) });
  }
  if (matches(text, KEYWORDS.bye)) return build({ text: RESPONSES.bye, context, quickReplies: [] });

  return build({ text: RESPONSES.fallback, context, handoff: true });
}

export const demoEngine: AssistantEngine = { mode: "demo", reply: demoReply };