"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deleteImageAction, moveImageAction, setCoverAction } from "@/app/admin/actions";
import { PhotoLightbox } from "@/components/photo-lightbox";
import type { VehicleImage } from "@/lib/vehicles";

const smallButton =
  "rounded-md border border-line bg-white px-2 py-1 text-xs font-semibold text-navy transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40";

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
  const [viewer, setViewer] = useState<number | null>(null);

  async function uploadFiles(files: File[]) {
    setBusy(true);
    setFailures([]);
    const problems: string[] = [];

    for (let index = 0; index < files.length; index += 1) {
      setProgress(`Enviando ${index + 1} de ${files.length}...`);
      const body = new FormData();
      body.append("file", files[index]);
      try {
        const response = await fetch(`/api/admin/vehicles/${vehicleId}/images`, { method: "POST", body });
        if (!response.ok) {
          const data = (await response.json().catch(() => ({}))) as { error?: string };
          problems.push(`${files[index].name}: ${data.error ?? "falha no envio"}`);
        }
      } catch {
        problems.push(`${files[index].name}: sem conexão`);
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
        Escolha várias fotos de uma vez. JPG, PNG ou WebP, até 10 MB cada, no máximo 20 por veículo. A primeira foto
        enviada vira a capa. Clique em uma foto para ver em tela cheia.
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
              <div className="group relative aspect-[4/3] bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={`Foto ${index + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none"
                />
                <button
                  type="button"
                  onClick={() => setViewer(index)}
                  aria-label={`Ver foto ${index + 1} em tela cheia`}
                  className="absolute inset-0 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-brand"
                />
                {image.isCover ? (
                  <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-navy px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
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

      {viewer !== null ? (
        <PhotoLightbox
          images={images.map((image, position) => ({ url: image.url, alt: `Foto ${position + 1}` }))}
          startIndex={viewer}
          onClose={() => setViewer(null)}
          unoptimized
        />
      ) : null}
    </section>
  );
}