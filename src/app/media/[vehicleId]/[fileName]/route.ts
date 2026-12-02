import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { CONTENT_TYPES, FILE_NAME_RE, UUID_RE, readVehicleImage, type ImageExtension } from "@/lib/storage";

type RouteContext = { params: Promise<{ vehicleId: string; fileName: string }> };

const notFound = () => new Response("Não encontrado", { status: 404 });

export async function GET(_request: Request, { params }: RouteContext): Promise<Response> {
  const { vehicleId, fileName } = await params;
  if (!UUID_RE.test(vehicleId) || !FILE_NAME_RE.test(fileName)) return notFound();

  const rows = await query<{ status: string }>(
    `SELECT v.status
       FROM vehicle_images i
       JOIN vehicles v ON v.id = i.vehicle_id
      WHERE i.vehicle_id = $1 AND i.file_name = $2`,
    [vehicleId, fileName],
  );
  const row = rows[0];
  if (!row) return notFound();

  // Fotos de rascunho ou arquivado só aparecem para quem está logado no painel.
  const isPublic = row.status === "published";
  if (!isPublic && !(await getCurrentUser())) return notFound();

  const buffer = await readVehicleImage(vehicleId, fileName);
  if (!buffer) return notFound();

  const extension = fileName.split(".").pop() as ImageExtension;
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": CONTENT_TYPES[extension],
            "Cache-Control": isPublic ? "public, max-age=31536000, s-maxage=86400, immutable" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}