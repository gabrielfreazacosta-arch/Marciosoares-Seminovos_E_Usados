import { getCurrentUser } from "@/lib/auth";
import {
  MAX_IMAGE_BYTES,
  MAX_IMAGES_PER_VEHICLE,
  UUID_RE,
  detectImageExtension,
  removeVehicleImage,
  saveVehicleImage,
} from "@/lib/storage";
import { addImage, countImages, vehicleExists } from "@/lib/vehicles";

type RouteContext = { params: Promise<{ id: string }> };

function fail(error: string, status: number): Response {
  return Response.json({ error }, { status });
}

export async function POST(request: Request, { params }: RouteContext): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return fail("Sessão expirada. Entre novamente.", 401);

  // Bloqueia envios vindos de outro site.
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get("host")) return fail("Origem não permitida.", 403);
    } catch {
      return fail("Origem não permitida.", 403);
    }
  }

  const { id } = await params;
  if (!UUID_RE.test(id) || !(await vehicleExists(id))) return fail("Veículo não encontrado.", 404);

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return fail("Envio inválido.", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return fail("Nenhum arquivo recebido.", 400);
    if (file.size > MAX_IMAGE_BYTES) return fail("A foto passa de 4 MB.", 413);
  if ((await countImages(id)) >= MAX_IMAGES_PER_VEHICLE) {
    return fail(`Limite de ${MAX_IMAGES_PER_VEHICLE} fotos por veículo.`, 409);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const extension = detectImageExtension(buffer);
  if (!extension) return fail("Formato não aceito. Use JPG, PNG ou WebP.", 415);

  const fileName = await saveVehicleImage(id, buffer, extension);
  try {
    await addImage(id, fileName);
  } catch (error) {
    console.error("Erro ao registrar a foto:", error);
    await removeVehicleImage(id, fileName);
    return fail("Não foi possível salvar a foto.", 500);
  }

  return Response.json({ ok: true });
}