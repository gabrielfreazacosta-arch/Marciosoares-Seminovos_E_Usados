"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deleteImageAction, moveImageAction, setCoverAction } from "@/app/admin/actions";
import type { VehicleImage } from "@/lib/vehicles";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const SKIP_RESIZE_BYTES = 1_500_000;
const MAX_SIDE = 2000;

const smallButton =
  "rounded-md border border-line bg-white px-2 py-1 text-xs font-semibold text-navy transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40";

async function prepareImage(file: File): Promise<File> {
  if (file.size <= SKIP_RESIZE_BYTES) return file;

  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) {
      bitmap.close();
      return file;
    }

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob || blob.size >= file.size) return file;

    return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  }
}

function ImageAction({
  action,
  vehicleId,
  imageId,
  direction,
  label,
  disabled,
  confirmMessage,
}: {
  action: (formData: FormData) => Promise<void>;
  vehicleId: string;
  imageId: string;
  direction?: "up" | "down";
  label: string;
  disabled?: boolean;
  confirmMessage?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (confirmMessage && !window.confirm(confirmMessage)) event.preventDefault();
      }}
    >
      <input type="hidden" name="vehicleId" value={vehicleId} />
      <input type="hidden" name="imageId" value={imageId} />
      {direction ? <input type="hidden" name="direction" value={direction} /> : null}
      <button type="submit" disabled={disabled} className={smallButton}>{label}</button>
    </form>
  );
}

export function ImageManager({ vehicleId, images }: { vehicleId: string; images: VehicleImage[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [failures, setFailures] = useState<string[]>([]);

  async function uploadFiles(files: File[]) {
    setBusy(true);
    setFailures([]);
    const problems: string[] = [];

    for (let index = 0; index < files.length; index += 1) {
      const original = files[index];
      setProgress(`Enviando ${index + 1} de ${files.length}...`);

      const prepared = await prepareImage(original);
      if (prepared.size > MAX_UPLOAD_BYTES) {
        problems.push(`${original.name}: foto grande demais, mesmo depois de reduzir (máximo de 4 MB).`);
        continue;
      }

      const body = new FormData();
      body.append("file", prepared);
      try {
        const response = await fetch(`/api/admin/vehicles/${vehicleId}/images`, { method: "POST", body });
        if (!response.ok) {
          const data = (await response.json().catch(() => ({}))) as { error?: string };
          problems.push(`${original.name}: ${data.error ?? "falha no envio"}`);
        }
      } catch {
        problems.push(`${original.name}: sem conexão`);
      }
    }

    setBusy(false);
    setProgress("");
    setFailures(problems);
    if (inputRef.current) inputRef.current.value = "";
    router.refresh();
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-6 sm:p-7">
      <h2 className="font-display text-lg font-bold text-navy">Fotos</h2>
      <p className="mt-1 text-sm text-muted">
        JPG, PNG ou WebP. Fotos grandes são reduzidas automaticamente. No máximo 20 fotos. A primeira foto enviada
        vira a capa.
      </p>

      <div className="mt-5">
        <label
          htmlFor="image-upload"
          className={`inline-flex cursor-pointer items-center rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#275f8c] ${
            busy ? "pointer-events-none opacity-60" : ""
          }`}
        >
          {busy ? progress : "Adicionar fotos"}
        </label>
        <input
          ref={inputRef}
          id="image-upload"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={busy}
          className="sr-only"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            if (files.length > 0) void uploadFiles(files);
          }}
        />
      </div>

      {failures.length > 0 ? (
        <ul role="alert" className="mt-4 space-y-1 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {failures.map((failure) => <li key={failure}>{failure}</li>)}
        </ul>
      ) : null}

      {images.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
          Nenhuma foto ainda.
        </p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => (
            <li key={image.id} className="overflow-hidden rounded-xl border border-line">
              <div className="relative aspect-[4/3] bg-surface">
                <Image src={image.url} alt={`Foto ${index + 1}`} fill sizes="220px" unoptimized className="object-cover" />
                {image.isCover ? (
                  <span className="absolute left-2 top-2 rounded-full bg-navy px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                    Capa
                  </span>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-1.5 p-2.5">
                <ImageAction action={moveImageAction} vehicleId={vehicleId} imageId={image.id} direction="up" label="Antes" disabled={index === 0} />
                <ImageAction action={moveImageAction} vehicleId={vehicleId} imageId={image.id} direction="down" label="Depois" disabled={index === images.length - 1} />
                {!image.isCover ? (
                  <ImageAction action={setCoverAction} vehicleId={vehicleId} imageId={image.id} label="Definir capa" />
                ) : null}
                <ImageAction action={deleteImageAction} vehicleId={vehicleId} imageId={image.id} label="Remover" confirmMessage="Remover esta foto?" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}