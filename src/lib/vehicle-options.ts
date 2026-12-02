export const TRANSMISSIONS = [
  { value: "manual", label: "Manual" },
  { value: "automatic", label: "Automático" },
  { value: "automated", label: "Automatizado" },
  { value: "cvt", label: "CVT" },
] as const;

export const FUELS = [
  { value: "flex", label: "Flex" },
  { value: "gasoline", label: "Gasolina" },
  { value: "ethanol", label: "Etanol" },
  { value: "diesel", label: "Diesel" },
  { value: "hybrid", label: "Híbrido" },
  { value: "electric", label: "Elétrico" },
  { value: "gnv", label: "GNV" },
] as const;

export const CATEGORIES = [
  { value: "hatch", label: "Hatch" },
  { value: "sedan", label: "Sedã" },
  { value: "suv", label: "SUV" },
  { value: "pickup", label: "Picape" },
  { value: "minivan", label: "Minivan" },
  { value: "coupe", label: "Cupê" },
  { value: "van", label: "Van / Utilitário" },
  { value: "other", label: "Outro" },
] as const;

export const STEERINGS = [
  { value: "mechanical", label: "Mecânica" },
  { value: "hydraulic", label: "Hidráulica" },
  { value: "electric", label: "Elétrica" },
  { value: "electrohydraulic", label: "Eletro-hidráulica" },
] as const;

export const STATUSES = [
  { value: "draft", label: "Rascunho" },
  { value: "published", label: "Publicado" },
  { value: "archived", label: "Arquivado" },
] as const;

export const AVAILABILITIES = [
  { value: "available", label: "Disponível" },
  { value: "reserved", label: "Reservado" },
  { value: "sold", label: "Vendido" },
] as const;

export const FEATURE_OPTIONS: readonly string[] = [
  "Ar-condicionado",
  "Ar quente",
  "Direção assistida",
  "Vidros elétricos",
  "Travas elétricas",
  "Retrovisores elétricos",
  "Alarme",
  "Airbag",
  "Freios ABS",
  "Desembaçador traseiro",
  "Rodas de liga leve",
  "Bancos de couro",
  "Central multimídia",
  "Som",
  "Câmera de ré",
  "Sensor de estacionamento",
  "Computador de bordo",
  "Piloto automático",
];

export const BRAND_SUGGESTIONS: readonly string[] = [
  "Chevrolet", "Citroën", "Fiat", "Ford", "Honda", "Hyundai", "Jeep", "Kia", "Mitsubishi",
  "Nissan", "Peugeot", "Renault", "Toyota", "Volkswagen",
];

export const COLOR_SUGGESTIONS: readonly string[] = [
  "Branco", "Preto", "Prata", "Cinza", "Vermelho", "Azul", "Verde", "Marrom", "Bege", "Dourado", "Laranja", "Amarelo", "Vinho",
];

export type Transmission = (typeof TRANSMISSIONS)[number]["value"];
export type Fuel = (typeof FUELS)[number]["value"];
export type Category = (typeof CATEGORIES)[number]["value"];
export type Steering = (typeof STEERINGS)[number]["value"];
export type Status = (typeof STATUSES)[number]["value"];
export type Availability = (typeof AVAILABILITIES)[number]["value"];

export function labelOf(options: readonly { value: string; label: string }[], value: string | null | undefined): string {
  return options.find((option) => option.value === value)?.label ?? "";
}

export function isOption<T extends string>(options: readonly { value: T }[], value: string): value is T {
  return options.some((option) => option.value === value);
}