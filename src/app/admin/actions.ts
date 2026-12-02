"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { destroySession, requireUser } from "@/lib/auth";
import { UUID_RE, removeVehicleFolder, removeVehicleImage } from "@/lib/storage";
import { AVAILABILITIES, STATUSES, isOption } from "@/lib/vehicle-options";
import { parseVehicleForm, type VehicleFormState } from "@/lib/vehicle-validation";
import {
  createVehicle,
  deleteImage,
  deleteVehicle,
  moveImage,
  setCoverImage,
  updateVehicle,
  updateVehicleField,
} from "@/lib/vehicles";

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

export async function saveVehicleAction(
  vehicleId: string | null,
  _previous: VehicleFormState,
  formData: FormData,
): Promise<VehicleFormState> {
  await requireUser();

  if (vehicleId !== null && !UUID_RE.test(vehicleId)) {
    return { errors: { form: "Veículo inválido." } };
  }

  const parsed = parseVehicleForm(formData);
  if (!parsed.ok) {
    return { errors: parsed.errors, values: parsed.values };
  }

  let createdId: string | null = null;
  try {
    if (vehicleId === null) {
      createdId = await createVehicle(parsed.data);
    } else {
      await updateVehicle(vehicleId, parsed.data);
    }
  } catch (error) {
    console.error("Erro ao salvar o veículo:", error);
    return { errors: { form: "Não foi possível salvar agora. Tente novamente." }, values: parsed.values };
  }

    revalidatePath("/admin");
  if (createdId) return { errors: {}, createdId, values: parsed.values };

  revalidatePath(`/admin/veiculos/${vehicleId}`);
  return { errors: {}, message: "Alterações salvas.", values: parsed.values };
}

export async function quickUpdateAction(formData: FormData): Promise<void> {
  await requireUser();

  const id = String(formData.get("id") ?? "");
  const field = String(formData.get("field") ?? "");
  const value = String(formData.get("value") ?? "");
  if (!UUID_RE.test(id)) return;

  if (field === "status" && isOption(STATUSES, value)) {
    await updateVehicleField(id, "status", value);
  } else if (field === "availability" && isOption(AVAILABILITIES, value)) {
    await updateVehicleField(id, "availability", value);
  } else if (field === "featured" && (value === "true" || value === "false")) {
    await updateVehicleField(id, "featured", value === "true");
  }

  revalidatePath("/admin");
}

export async function deleteVehicleAction(formData: FormData): Promise<void> {
  await requireUser();

  const id = String(formData.get("id") ?? "");
  if (!UUID_RE.test(id)) return;

  await deleteVehicle(id);
  await removeVehicleFolder(id);
  revalidatePath("/admin");
  redirect("/admin");
}

function readImageIds(formData: FormData): { vehicleId: string; imageId: string } | null {
  const vehicleId = String(formData.get("vehicleId") ?? "");
  const imageId = String(formData.get("imageId") ?? "");
  return UUID_RE.test(vehicleId) && UUID_RE.test(imageId) ? { vehicleId, imageId } : null;
}

export async function setCoverAction(formData: FormData): Promise<void> {
  await requireUser();
  const ids = readImageIds(formData);
  if (!ids) return;
  await setCoverImage(ids.vehicleId, ids.imageId);
  revalidatePath(`/admin/veiculos/${ids.vehicleId}`);
}

export async function moveImageAction(formData: FormData): Promise<void> {
  await requireUser();
  const ids = readImageIds(formData);
  const direction = formData.get("direction");
  if (!ids || (direction !== "up" && direction !== "down")) return;
  await moveImage(ids.vehicleId, ids.imageId, direction);
  revalidatePath(`/admin/veiculos/${ids.vehicleId}`);
}

export async function deleteImageAction(formData: FormData): Promise<void> {
  await requireUser();
  const ids = readImageIds(formData);
  if (!ids) return;
  const fileName = await deleteImage(ids.vehicleId, ids.imageId);
  if (fileName) await removeVehicleImage(ids.vehicleId, fileName);
  revalidatePath(`/admin/veiculos/${ids.vehicleId}`);
}