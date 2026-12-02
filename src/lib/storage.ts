import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, list, put } from "@vercel/blob";

const STORAGE_ROOT = path.join(process.cwd(), "storage", "vehicles");
const USE_BLOB = Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const MAX_IMAGES_PER_VEHICLE = 20;
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const FILE_NAME_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;

export const CONTENT_TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;
export type ImageExtension = keyof typeof CONTENT_TYPES;

export function detectImageExtension(buffer: Buffer): ImageExtension | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "jpg";
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return "png";
  }
  if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") {
    return "webp";
  }
  return null;
}

function normalizedId(vehicleId: string): string {
  if (!UUID_RE.test(vehicleId)) throw new Error("Identificador de veículo inválido.");
  return vehicleId.toLowerCase();
}

function vehicleDir(vehicleId: string): string {
  return path.join(STORAGE_ROOT, normalizedId(vehicleId));
}

function blobPath(vehicleId: string, fileName: string): string {
  return `vehicles/${normalizedId(vehicleId)}/${fileName}`;
}

function assertFileName(fileName: string): void {
  if (!FILE_NAME_RE.test(fileName)) throw new Error("Nome de arquivo inválido.");
}

export async function saveVehicleImage(vehicleId: string, buffer: Buffer, extension: ImageExtension): Promise<string> {
  const fileName = `${randomUUID()}.${extension}`;

  if (USE_BLOB) {
    await put(blobPath(vehicleId, fileName), buffer, {
      access: "private",
      addRandomSuffix: false,
      contentType: CONTENT_TYPES[extension],
      cacheControlMaxAge: 31536000,
    });
    return fileName;
  }

  const dir = vehicleDir(vehicleId);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, fileName), buffer);
  return fileName;
}

export async function readVehicleImage(vehicleId: string, fileName: string): Promise<Buffer | null> {
  assertFileName(fileName);

  if (USE_BLOB) {
    try {
      const result = await get(blobPath(vehicleId, fileName), { access: "private" });
      if (!result || result.statusCode !== 200 || !result.stream) return null;
      return Buffer.from(await new Response(result.stream).arrayBuffer());
    } catch (error) {
      console.error("Erro ao ler a foto no Blob:", error);
      return null;
    }
  }

  try {
    return await readFile(path.join(vehicleDir(vehicleId), fileName));
  } catch {
    return null;
  }
}

export async function removeVehicleImage(vehicleId: string, fileName: string): Promise<void> {
  assertFileName(fileName);

  if (USE_BLOB) {
    await del(blobPath(vehicleId, fileName));
    return;
  }

  await rm(path.join(vehicleDir(vehicleId), fileName), { force: true });
}

export async function removeVehicleFolder(vehicleId: string): Promise<void> {
  if (USE_BLOB) {
    const { blobs } = await list({ prefix: `vehicles/${normalizedId(vehicleId)}/` });
    if (blobs.length > 0) await del(blobs.map((blob) => blob.pathname));
    return;
  }

  await rm(vehicleDir(vehicleId), { recursive: true, force: true });
}