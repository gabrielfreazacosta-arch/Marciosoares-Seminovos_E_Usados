import {
  AVAILABILITIES,
  CATEGORIES,
  FEATURE_OPTIONS,
  FUELS,
  STATUSES,
  STEERINGS,
  TRANSMISSIONS,
  isOption,
  type Availability,
  type Category,
  type Fuel,
  type Status,
  type Steering,
  type Transmission,
} from "@/lib/vehicle-options";

export type VehicleInput = {
  brand: string;
  model: string;
  version: string | null;
  manufactureYear: number;
  modelYear: number;
  priceReais: number;
  mileageKm: number;
  transmission: Transmission;
  fuel: Fuel;
  color: string;
  category: Category;
  doors: number | null;
  engine: string | null;
  steering: Steering | null;
  plateFinal: number | null;
  acceptsTrade: boolean;
  description: string | null;
  features: string[];
  olxUrl: string | null;
  status: Status;
  availability: Availability;
  featured: boolean;
};

export type FieldErrors = Record<string, string>;
export type RawValues = { fields: Record<string, string>; features: string[] };
export type VehicleFormState = { errors: FieldErrors; message?: string; values?: RawValues; createdId?: string };

type ParseResult =
  | { ok: true; data: VehicleInput; values: RawValues }
  | { ok: false; errors: FieldErrors; values: RawValues };

const TEXT_FIELDS = [
  "brand", "model", "version", "manufacture_year", "model_year", "price", "mileage", "transmission", "fuel",
  "color", "category", "doors", "engine", "steering", "plate_final", "description", "olx_url", "status", "availability",
] as const;

function readRaw(formData: FormData): RawValues {
  const fields: Record<string, string> = {};
  for (const name of TEXT_FIELDS) {
    const value = formData.get(name);
    fields[name] = typeof value === "string" ? value.trim() : "";
  }
  fields.accepts_trade = formData.get("accepts_trade") === "on" ? "on" : "";
  fields.featured = formData.get("featured") === "on" ? "on" : "";

  const features = formData
    .getAll("features")
    .filter((value): value is string => typeof value === "string" && FEATURE_OPTIONS.includes(value));

  return { fields, features };
}

function parseInteger(raw: string): number | null {
  const cleaned = raw.replace(/[.\s]/g, "");
  return /^\d{1,9}$/.test(cleaned) ? Number(cleaned) : null;
}

function parseYear(raw: string): number | null {
  return /^\d{4}$/.test(raw) ? Number(raw) : null;
}

function isValidOlxUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && (url.hostname === "olx.com.br" || url.hostname.endsWith(".olx.com.br"));
  } catch {
    return false;
  }
}

export function parseVehicleForm(formData: FormData): ParseResult {
  const values = readRaw(formData);
  const f = values.fields;
  const errors: FieldErrors = {};
  const maxYear = new Date().getFullYear() + 1;

  if (f.brand.length < 2 || f.brand.length > 40) errors.brand = "Informe a marca (de 2 a 40 caracteres).";
  if (f.model.length < 1 || f.model.length > 60) errors.model = "Informe o modelo.";
  if (f.version.length > 80) errors.version = "A versão pode ter no máximo 80 caracteres.";

  const manufactureYear = parseYear(f.manufacture_year);
  if (manufactureYear === null || manufactureYear < 1950 || manufactureYear > maxYear) {
    errors.manufacture_year = `Informe o ano de fabricação com 4 dígitos (1950 a ${maxYear}).`;
  }

  const modelYear = parseYear(f.model_year);
  if (modelYear === null || modelYear < 1950 || modelYear > maxYear + 1) {
    errors.model_year = "Informe o ano do modelo com 4 dígitos.";
  } else if (manufactureYear !== null && (modelYear < manufactureYear || modelYear > manufactureYear + 1)) {
    errors.model_year = "O ano do modelo é o mesmo da fabricação ou o seguinte.";
  }

  let priceReais = 0;
  if (f.price.includes(",")) {
    errors.price = "Digite só o valor em reais, sem centavos. Exemplo: 45900";
  } else {
    const parsed = parseInteger(f.price.replace(/R\$/gi, ""));
    if (parsed === null || parsed < 1 || parsed > 9_999_999) {
      errors.price = "Informe um preço válido, em reais. Exemplo: 45900";
    } else {
      priceReais = parsed;
    }
  }

  const mileageKm = parseInteger(f.mileage);
  if (mileageKm === null || mileageKm > 2_000_000) errors.mileage = "Informe a quilometragem. Exemplo: 85000";

  if (!isOption(TRANSMISSIONS, f.transmission)) errors.transmission = "Escolha o câmbio.";
  if (!isOption(FUELS, f.fuel)) errors.fuel = "Escolha o combustível.";
  if (!isOption(CATEGORIES, f.category)) errors.category = "Escolha a categoria.";
  if (!isOption(STATUSES, f.status)) errors.status = "Escolha a situação da publicação.";
  if (!isOption(AVAILABILITIES, f.availability)) errors.availability = "Escolha a disponibilidade.";

  if (f.color.length < 2 || f.color.length > 30) errors.color = "Informe a cor.";

  const doors = f.doors === "" ? null : parseInteger(f.doors);
  if (f.doors !== "" && (doors === null || doors < 2 || doors > 6)) errors.doors = "Portas: de 2 a 6.";

  if (f.engine.length > 20) errors.engine = "No máximo 20 caracteres. Exemplo: 1.0";

  if (f.steering !== "" && !isOption(STEERINGS, f.steering)) errors.steering = "Escolha uma opção válida.";

  const plateFinal = f.plate_final === "" ? null : parseInteger(f.plate_final);
  if (f.plate_final !== "" && (plateFinal === null || plateFinal > 9)) errors.plate_final = "Digite um número de 0 a 9.";

  if (f.description.length > 4000) errors.description = "A descrição pode ter no máximo 4000 caracteres.";

  if (f.olx_url !== "" && !isValidOlxUrl(f.olx_url)) {
    errors.olx_url = "Cole o link completo do anúncio na OLX (começa com https:// e é do olx.com.br).";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, values };
  }

  return {
    ok: true,
    values,
    data: {
      brand: f.brand,
      model: f.model,
      version: f.version || null,
      manufactureYear: manufactureYear ?? 0,
      modelYear: modelYear ?? 0,
      priceReais,
      mileageKm: mileageKm ?? 0,
      transmission: f.transmission as Transmission,
      fuel: f.fuel as Fuel,
      color: f.color,
      category: f.category as Category,
      doors,
      engine: f.engine || null,
      steering: f.steering === "" ? null : (f.steering as Steering),
      plateFinal,
      acceptsTrade: f.accepts_trade === "on",
      description: f.description || null,
      features: values.features,
      olxUrl: f.olx_url || null,
      status: f.status as Status,
      availability: f.availability as Availability,
      featured: f.featured === "on",
    },
  };
}