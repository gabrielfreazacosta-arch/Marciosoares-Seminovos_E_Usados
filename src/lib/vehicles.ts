import { randomBytes } from "node:crypto";
import type { PoolClient } from "pg";
import { getPool, query } from "@/lib/db";
import type { Availability, Category, Fuel, Status, Steering, Transmission } from "@/lib/vehicle-options";
import type { VehicleInput } from "@/lib/vehicle-validation";
import type { CatalogFilters, CatalogSort } from "@/lib/catalog";
import type { AdminFilters, AdminSort } from "@/lib/admin-filters";
type ImageRow = { id: string; fileName: string; position: number; isCover: boolean };

type VehicleRow = {
  id: string;
  slug: string;
  brand: string;
  model: string;
  version: string | null;
  manufactureYear: number;
  modelYear: number;
  priceCents: number;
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
  city: string;
  status: Status;
  availability: Availability;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
  images: ImageRow[];
};

export type VehicleImage = ImageRow & { url: string };
export type Vehicle = Omit<VehicleRow, "images"> & { images: VehicleImage[]; coverUrl: string | null };

const SELECT_VEHICLES = `
  SELECT v.id, v.slug, v.brand, v.model, v.version,
         v.manufacture_year AS "manufactureYear", v.model_year AS "modelYear",
         v.price_cents AS "priceCents", v.mileage_km AS "mileageKm",
         v.transmission, v.fuel, v.color, v.category, v.doors, v.engine, v.steering,
         v.plate_final AS "plateFinal", v.accepts_trade AS "acceptsTrade",
         v.description, v.features, v.olx_url AS "olxUrl", v.city, v.status, v.availability, v.featured,
         v.created_at AS "createdAt", v.updated_at AS "updatedAt",
         COALESCE(
           json_agg(
             json_build_object('id', i.id, 'fileName', i.file_name, 'position', i.position, 'isCover', i.is_cover)
             ORDER BY i.position, i.created_at
           ) FILTER (WHERE i.id IS NOT NULL),
           '[]'::json
         ) AS images
    FROM vehicles v
    LEFT JOIN vehicle_images i ON i.vehicle_id = v.id
`;

function toVehicle(row: VehicleRow): Vehicle {
  const images: VehicleImage[] = row.images.map((image) => ({
    ...image,
    url: `/media/${row.id}/${image.fileName}`,
  }));
  const cover = images.find((image) => image.isCover) ?? images[0] ?? null;
  return { ...row, images, coverUrl: cover ? cover.url : null };
}

export async function listPublishedVehicles(limit = 100): Promise<Vehicle[]> {
  const rows = await query<VehicleRow>(
    `${SELECT_VEHICLES}
      WHERE v.status = 'published'
      GROUP BY v.id
      ORDER BY (v.availability = 'available') DESC, v.featured DESC, v.created_at DESC
      LIMIT $1`,
    [limit],
  );
  return rows.map(toVehicle);
}

/** Versão que nunca derruba a página: se o banco estiver fora do ar, mostra a lista vazia. */
export async function listPublishedVehiclesSafe(limit = 100): Promise<Vehicle[]> {
  try {
    return await listPublishedVehicles(limit);
  } catch (error) {
    console.error("Não foi possível carregar os veículos:", error);
    return [];
  }
}

export async function getPublishedVehicleBySlug(slug: string): Promise<Vehicle | null> {
  const rows = await query<VehicleRow>(
    `${SELECT_VEHICLES} WHERE v.slug = $1 AND v.status = 'published' GROUP BY v.id`,
    [slug],
  );
  return rows[0] ? toVehicle(rows[0]) : null;
}

export async function listAllVehicles(): Promise<Vehicle[]> {
  const rows = await query<VehicleRow>(`${SELECT_VEHICLES} GROUP BY v.id ORDER BY v.created_at DESC`);
  return rows.map(toVehicle);
}

export async function getVehicleById(id: string): Promise<Vehicle | null> {
  const rows = await query<VehicleRow>(`${SELECT_VEHICLES} WHERE v.id = $1 GROUP BY v.id`, [id]);
  return rows[0] ? toVehicle(rows[0]) : null;
}

export async function vehicleExists(id: string): Promise<boolean> {
  const rows = await query<{ id: string }>("SELECT id FROM vehicles WHERE id = $1", [id]);
  return rows.length > 0;
}

const COLUMNS = [
  "brand", "model", "version", "manufacture_year", "model_year", "price_cents", "mileage_km", "transmission",
  "fuel", "color", "category", "doors", "engine", "steering", "plate_final", "accepts_trade", "description",
  "features", "olx_url", "status", "availability", "featured",
] as const;

function toParams(input: VehicleInput): unknown[] {
  return [
    input.brand, input.model, input.version, input.manufactureYear, input.modelYear, input.priceReais * 100,
    input.mileageKm, input.transmission, input.fuel, input.color, input.category, input.doors, input.engine,
    input.steering, input.plateFinal, input.acceptsTrade, input.description, input.features, input.olxUrl,
    input.status, input.availability, input.featured,
  ];
}

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildSlug(input: VehicleInput): string {
  const base = slugify(`${input.brand} ${input.model} ${input.version ?? ""} ${input.modelYear}`).slice(0, 80);
  return `${base}-${randomBytes(3).toString("hex")}`;
}

export async function createVehicle(input: VehicleInput): Promise<string> {
  const placeholders = Array.from({ length: COLUMNS.length + 1 }, (_, index) => `$${index + 1}`).join(", ");
  const rows = await query<{ id: string }>(
    `INSERT INTO vehicles (slug, ${COLUMNS.join(", ")}) VALUES (${placeholders}) RETURNING id`,
    [buildSlug(input), ...toParams(input)],
  );
  return rows[0].id;
}

export async function updateVehicle(id: string, input: VehicleInput): Promise<void> {
  const assignments = COLUMNS.map((column, index) => `${column} = $${index + 1}`).join(", ");
  await query(`UPDATE vehicles SET ${assignments}, updated_at = now() WHERE id = $${COLUMNS.length + 1}`, [
    ...toParams(input),
    id,
  ]);
}

export async function updateVehicleField(
  id: string,
  field: "status" | "availability" | "featured",
  value: string | boolean,
): Promise<void> {
  const columns = { status: "status", availability: "availability", featured: "featured" } as const;
  await query(`UPDATE vehicles SET ${columns[field]} = $1, updated_at = now() WHERE id = $2`, [value, id]);
}

export async function deleteVehicle(id: string): Promise<void> {
  await query("DELETE FROM vehicles WHERE id = $1", [id]);
}

async function withTransaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function countImages(vehicleId: string): Promise<number> {
  const rows = await query<{ total: string }>("SELECT count(*) AS total FROM vehicle_images WHERE vehicle_id = $1", [
    vehicleId,
  ]);
  return Number(rows[0]?.total ?? 0);
}

/** Adiciona a foto no fim da fila. A primeira foto do veículo vira a capa. */
export async function addImage(vehicleId: string, fileName: string): Promise<void> {
  await query(
    `INSERT INTO vehicle_images (vehicle_id, file_name, position, is_cover)
     SELECT $1::uuid, $2::text, COALESCE(MAX(position), -1) + 1,
            NOT EXISTS (SELECT 1 FROM vehicle_images WHERE vehicle_id = $1::uuid AND is_cover)
       FROM vehicle_images WHERE vehicle_id = $1::uuid`,
    [vehicleId, fileName],
  );
}

export async function setCoverImage(vehicleId: string, imageId: string): Promise<void> {
  await withTransaction(async (client) => {
    await client.query("UPDATE vehicle_images SET is_cover = false WHERE vehicle_id = $1 AND is_cover", [vehicleId]);
    await client.query("UPDATE vehicle_images SET is_cover = true WHERE id = $1 AND vehicle_id = $2", [
      imageId,
      vehicleId,
    ]);
  });
}

export async function moveImage(vehicleId: string, imageId: string, direction: "up" | "down"): Promise<void> {
  await withTransaction(async (client) => {
    const { rows } = await client.query<{ id: string }>(
      "SELECT id FROM vehicle_images WHERE vehicle_id = $1 ORDER BY position, created_at FOR UPDATE",
      [vehicleId],
    );
    const ids = rows.map((row) => row.id);
    const index = ids.indexOf(imageId);
    const target = direction === "up" ? index - 1 : index + 1;
    if (index === -1 || target < 0 || target >= ids.length) return;

    [ids[index], ids[target]] = [ids[target], ids[index]];
    for (let position = 0; position < ids.length; position += 1) {
      await client.query("UPDATE vehicle_images SET position = $1 WHERE id = $2", [position, ids[position]]);
    }
  });
}

/** Remove a foto do banco e devolve o nome do arquivo para apagar do disco. */
export async function deleteImage(vehicleId: string, imageId: string): Promise<string | null> {
  return withTransaction(async (client) => {
    const { rows } = await client.query<{ file_name: string; is_cover: boolean }>(
      "DELETE FROM vehicle_images WHERE id = $1 AND vehicle_id = $2 RETURNING file_name, is_cover",
      [imageId, vehicleId],
    );
    const removed = rows[0];
    if (!removed) return null;

    if (removed.is_cover) {
      await client.query(
        `UPDATE vehicle_images SET is_cover = true
          WHERE id = (SELECT id FROM vehicle_images WHERE vehicle_id = $1 ORDER BY position, created_at LIMIT 1)`,
        [vehicleId],
      );
    }
    return removed.file_name;
  });
}
const ORDER_BY: Record<CatalogSort, string> = {
  recent: "v.featured DESC, v.created_at DESC",
  price_asc: "v.price_cents ASC, v.created_at DESC",
  price_desc: "v.price_cents DESC, v.created_at DESC",
  year_desc: "v.model_year DESC, v.manufacture_year DESC, v.created_at DESC",
  km_asc: "v.mileage_km ASC, v.created_at DESC",
};

/** Busca no catálogo público. Todos os valores entram como parâmetros, nunca dentro do texto do SQL. */
export async function searchPublishedVehicles(filters: CatalogFilters): Promise<Vehicle[]> {
  const conditions: string[] = ["v.status = 'published'"];
  const params: unknown[] = [];

  const add = (sql: string, value: unknown) => {
    params.push(value);
    conditions.push(sql.replace("?", `$${params.length}`));
  };

  for (const word of filters.q.split(/\s+/).filter(Boolean).slice(0, 5)) {
    add(
          "(v.brand || ' ' || v.model || ' ' || COALESCE(v.version, '') || ' ' || v.color) ILIKE ?",
      `%${word.replace(/[\\%_]/g, "\\$&")}%`,
    );
  }
  if (filters.brand) add("lower(v.brand) = lower(?)", filters.brand);
  if (filters.transmission === "manual") conditions.push("v.transmission = 'manual'");
  if (filters.transmission === "automatic") conditions.push("v.transmission <> 'manual'");
  if (filters.fuel) add("v.fuel = ?", filters.fuel);
  if (filters.category) add("v.category = ?", filters.category);
  if (filters.priceMax !== null) add("v.price_cents <= ?", filters.priceMax * 100);
  if (filters.yearMin !== null) add("v.model_year >= ?", filters.yearMin);
  if (filters.kmMax !== null) add("v.mileage_km <= ?", filters.kmMax);
  if (filters.onlyAvailable) conditions.push("v.availability = 'available'");

  const rows = await query<VehicleRow>(
    `${SELECT_VEHICLES}
      WHERE ${conditions.join(" AND ")}
      GROUP BY v.id
      ORDER BY CASE v.availability WHEN 'available' THEN 0 WHEN 'reserved' THEN 1 ELSE 2 END,
               ${ORDER_BY[filters.sort]}
      LIMIT 100`,
    params,
  );
  return rows.map(toVehicle);
}

export async function searchPublishedVehiclesSafe(filters: CatalogFilters): Promise<Vehicle[]> {
  try {
    return await searchPublishedVehicles(filters);
  } catch (error) {
    console.error("Não foi possível buscar os veículos:", error);
    return [];
  }
}

/** Marcas dos veículos publicados, com a quantidade de cada uma. */
export async function listBrandFacetsSafe(): Promise<{ brand: string; total: number }[]> {
  try {
    return await query<{ brand: string; total: number }>(
      `SELECT min(brand) AS brand, count(*)::int AS total
         FROM vehicles
        WHERE status = 'published'
        GROUP BY lower(brand)
        ORDER BY lower(brand)`,
    );
  } catch (error) {
    console.error("Não foi possível listar as marcas:", error);
    return [];
  }
}

export type ShortcutCounts = {
  upTo40: number;
  upTo60: number;
  upTo80: number;
  automatic: number;
  hatch: number;
  sedan: number;
  suv: number;
  pickup: number;
};

/** Quantos veículos não vendidos existem em cada atalho da home. */
export async function getShortcutCounts(): Promise<ShortcutCounts | null> {
  try {
    const rows = await query<ShortcutCounts>(
      `SELECT count(*) FILTER (WHERE price_cents <= 4000000)::int AS "upTo40",
              count(*) FILTER (WHERE price_cents <= 6000000)::int AS "upTo60",
              count(*) FILTER (WHERE price_cents <= 8000000)::int AS "upTo80",
              count(*) FILTER (WHERE transmission <> 'manual')::int AS "automatic",
              count(*) FILTER (WHERE category = 'hatch')::int AS "hatch",
              count(*) FILTER (WHERE category = 'sedan')::int AS "sedan",
              count(*) FILTER (WHERE category = 'suv')::int AS "suv",
              count(*) FILTER (WHERE category = 'pickup')::int AS "pickup"
         FROM vehicles
        WHERE status = 'published' AND availability <> 'sold'`,
    );
    return rows[0] ?? null;
  } catch (error) {
    console.error("Não foi possível calcular os atalhos:", error);
    return null;
  }
}
const ADMIN_ORDER_BY: Record<AdminSort, string> = {
  created_desc: "v.created_at DESC",
  updated_desc: "v.updated_at DESC",
  price_asc: "v.price_cents ASC, v.created_at DESC",
  price_desc: "v.price_cents DESC, v.created_at DESC",
  year_desc: "v.model_year DESC, v.manufacture_year DESC, v.created_at DESC",
  km_asc: "v.mileage_km ASC, v.created_at DESC",
  brand_asc: "lower(v.brand) ASC, lower(v.model) ASC, v.model_year DESC",
};

/** Lista do painel: enxerga todas as situações. Todos os valores entram como parâmetros do SQL. */
export async function searchAllVehicles(filters: AdminFilters): Promise<Vehicle[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  const add = (sql: string, value: unknown) => {
    params.push(value);
    conditions.push(sql.replace("?", `$${params.length}`));
  };

  for (const word of filters.q.split(/\s+/).filter(Boolean).slice(0, 5)) {
    add(
      "(v.brand || ' ' || v.model || ' ' || COALESCE(v.version, '') || ' ' || v.color) ILIKE ?",
      `%${word.replace(/[\\%_]/g, "\\$&")}%`,
    );
  }
  if (filters.status) add("v.status = ?", filters.status);
  if (filters.availability) add("v.availability = ?", filters.availability);
  if (filters.noPhotos) {
    conditions.push("NOT EXISTS (SELECT 1 FROM vehicle_images i2 WHERE i2.vehicle_id = v.id)");
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = await query<VehicleRow>(
    `${SELECT_VEHICLES} ${where} GROUP BY v.id ORDER BY ${ADMIN_ORDER_BY[filters.sort]} LIMIT 200`,
    params,
  );
  return rows.map(toVehicle);
}

export type AdminCounts = {
  total: number;
  published: number;
  draft: number;
  archived: number;
  sold: number;
  noPhotos: number;
};

/** Números do topo do painel, sempre sobre o estoque inteiro (sem filtros). */
export async function getAdminCounts(): Promise<AdminCounts> {
  const rows = await query<AdminCounts>(
    `SELECT count(*)::int AS total,
            count(*) FILTER (WHERE v.status = 'published')::int AS published,
            count(*) FILTER (WHERE v.status = 'draft')::int AS draft,
            count(*) FILTER (WHERE v.status = 'archived')::int AS archived,
            count(*) FILTER (WHERE v.availability = 'sold')::int AS sold,
            count(*) FILTER (WHERE COALESCE(x.photos, 0) = 0)::int AS "noPhotos"
       FROM vehicles v
       LEFT JOIN (SELECT vehicle_id, count(*) AS photos FROM vehicle_images GROUP BY vehicle_id) x
              ON x.vehicle_id = v.id`,
  );
  return rows[0] ?? { total: 0, published: 0, draft: 0, archived: 0, sold: 0, noPhotos: 0 };
}