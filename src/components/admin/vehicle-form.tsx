"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { saveVehicleAction } from "@/app/admin/actions";
import { inputClass, labelClass } from "@/components/admin/form-styles";
import {
  AVAILABILITIES,
  BRAND_SUGGESTIONS,
  CATEGORIES,
  COLOR_SUGGESTIONS,
  FEATURE_OPTIONS,
  FUELS,
  STATUSES,
  STEERINGS,
  TRANSMISSIONS,
} from "@/lib/vehicle-options";
import type { FieldErrors, RawValues, VehicleFormState } from "@/lib/vehicle-validation";
import type { Vehicle } from "@/lib/vehicles";

const MAX_FILES = 20;
const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function toRaw(vehicle: Vehicle | null): RawValues {
  if (!vehicle) {
    return {
      fields: { transmission: "manual", fuel: "flex", category: "hatch", status: "published", availability: "available" },
      features: [],
    };
  }
  return {
    fields: {
      brand: vehicle.brand,
      model: vehicle.model,
      version: vehicle.version ?? "",
      manufacture_year: String(vehicle.manufactureYear),
      model_year: String(vehicle.modelYear),
      price: String(Math.round(vehicle.priceCents / 100)),
      mileage: String(vehicle.mileageKm),
      transmission: vehicle.transmission,
      fuel: vehicle.fuel,
      color: vehicle.color,
      category: vehicle.category,
      doors: vehicle.doors?.toString() ?? "",
      engine: vehicle.engine ?? "",
      steering: vehicle.steering ?? "",
      plate_final: vehicle.plateFinal?.toString() ?? "",
      description: vehicle.description ?? "",
      olx_url: vehicle.olxUrl ?? "",
      status: vehicle.status,
      availability: vehicle.availability,
      accepts_trade: vehicle.acceptsTrade ? "on" : "",
      featured: vehicle.featured ? "on" : "",
    },
    features: vehicle.features,
  };
}

type ShellProps = {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
};

function FieldShell({ id, label, required, error, hint, children }: ShellProps) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
        {required ? <span aria-hidden="true" className="text-red-600"> *</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

type CommonProps = { label: string; name: string; raw: RawValues; errors: FieldErrors; hint?: string; required?: boolean };

function describedBy(id: string, error?: string, hint?: string): string | undefined {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}

function TextField(
  props: CommonProps & { inputMode?: "numeric" | "text" | "url"; placeholder?: string; list?: string; maxLength?: number },
) {
  const { label, name, raw, errors, hint, required, inputMode, placeholder, list, maxLength } = props;
  const id = `f-${name}`;
  const error = errors[name];
  return (
    <FieldShell id={id} label={label} required={required} error={error} hint={hint}>
      <input
        id={id}
        name={name}
        type="text"
        defaultValue={raw.fields[name] ?? ""}
        inputMode={inputMode}
        placeholder={placeholder}
        list={list}
        maxLength={maxLength}
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={inputClass}
      />
    </FieldShell>
  );
}

function SelectField(
  props: CommonProps & { options: readonly { value: string; label: string }[]; allowEmpty?: boolean },
) {
  const { label, name, raw, errors, hint, required, options, allowEmpty } = props;
  const id = `f-${name}`;
  const error = errors[name];
  return (
    <FieldShell id={id} label={label} required={required} error={error} hint={hint}>
      <select
        id={id}
        name={name}
        defaultValue={raw.fields[name] ?? ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={inputClass}
      >
        {allowEmpty ? <option value="">Não informar</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </FieldShell>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-6 sm:p-7">
      <h2 className="font-display text-lg font-bold text-navy">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

type UploadState = { running: boolean; message: string; failures: string[]; doneId: string | null };

export function VehicleForm({ vehicle }: { vehicle: Vehicle | null }) {
  const router = useRouter();
  const action = saveVehicleAction.bind(null, vehicle?.id ?? null);
  const [state, formAction, pending] = useActionState<VehicleFormState, FormData>(action, { errors: {} });

  const [files, setFiles] = useState<File[]>([]);
  const [photoProblems, setPhotoProblems] = useState<string[]>([]);
  const [upload, setUpload] = useState<UploadState>({ running: false, message: "", failures: [], doneId: null });
  const handledId = useRef<string | null>(null);

  const raw = state.values ?? toRaw(vehicle);
  const errors = state.errors;
  const common = { raw, errors };

  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  // Depois que o servidor cria o veículo, envia as fotos escolhidas e abre a tela do veículo.
  useEffect(() => {
    const createdId = state.createdId;
    if (!createdId || handledId.current === createdId) return;
    handledId.current = createdId;

    const queue = files;

    async function finish(id: string) {
      const failures: string[] = [];

      for (let index = 0; index < queue.length; index += 1) {
        setUpload({ running: true, message: `Enviando foto ${index + 1} de ${queue.length}...`, failures: [], doneId: id });
        const body = new FormData();
        body.append("file", queue[index]);
        try {
          const response = await fetch(`/api/admin/vehicles/${id}/images`, { method: "POST", body });
          if (!response.ok) {
            const data = (await response.json().catch(() => ({}))) as { error?: string };
            failures.push(`${queue[index].name}: ${data.error ?? "falha no envio"}`);
          }
        } catch {
          failures.push(`${queue[index].name}: sem conexão`);
        }
      }

      if (failures.length === 0) {
        router.push(`/admin/veiculos/${id}?novo=1`);
        return;
      }
      setUpload({ running: false, message: "", failures, doneId: id });
    }

    void finish(createdId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.createdId]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const problems: string[] = [];
    const accepted: File[] = [];

    for (const file of Array.from(list)) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        problems.push(`${file.name}: formato não aceito (use JPG, PNG ou WebP).`);
      } else if (file.size > MAX_BYTES) {
        problems.push(`${file.name}: passa de 10 MB.`);
      } else {
        accepted.push(file);
      }
    }

    const room = MAX_FILES - files.length;
    if (accepted.length > room) problems.push(`Limite de ${MAX_FILES} fotos: as extras foram ignoradas.`);

    setFiles([...files, ...accepted.slice(0, Math.max(room, 0))]);
    setPhotoProblems(problems);
  }

  function removeFile(index: number) {
    setFiles((current) => current.filter((_, position) => position !== index));
  }

  function makeCover(index: number) {
    setFiles((current) => {
      const next = [...current];
      const [file] = next.splice(index, 1);
      next.unshift(file);
      return next;
    });
  }

  const locked = pending || upload.running || Boolean(state.createdId);

  return (
    <form action={formAction} className="space-y-6">
      <datalist id="brand-list">
        {BRAND_SUGGESTIONS.map((brand) => <option key={brand} value={brand} />)}
      </datalist>
      <datalist id="color-list">
        {COLOR_SUGGESTIONS.map((color) => <option key={color} value={color} />)}
      </datalist>

      <Card title="Identificação">
        <div className="grid gap-5 sm:grid-cols-3">
          <TextField {...common} label="Marca" name="brand" required list="brand-list" placeholder="Hyundai" />
          <TextField {...common} label="Modelo" name="model" required placeholder="HB20" />
          <TextField {...common} label="Versão" name="version" placeholder="Unique 1.0" />
        </div>
      </Card>

      <Card title="Ano, quilometragem e preço">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <TextField {...common} label="Ano de fabricação" name="manufacture_year" required inputMode="numeric" placeholder="2018" maxLength={4} />
          <TextField {...common} label="Ano do modelo" name="model_year" required inputMode="numeric" placeholder="2019" maxLength={4} />
          <TextField {...common} label="Quilometragem (km)" name="mileage" required inputMode="numeric" placeholder="85000" />
          <TextField {...common} label="Preço (R$)" name="price" required inputMode="numeric" placeholder="45900" hint="Só números, em reais, sem centavos." />
        </div>
      </Card>

      <Card title="Características">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <SelectField {...common} label="Câmbio" name="transmission" required options={TRANSMISSIONS} />
          <SelectField {...common} label="Combustível" name="fuel" required options={FUELS} />
          <SelectField {...common} label="Categoria" name="category" required options={CATEGORIES} />
          <TextField {...common} label="Cor" name="color" required list="color-list" placeholder="Prata" />
          <TextField {...common} label="Portas" name="doors" inputMode="numeric" placeholder="4" maxLength={1} />
          <TextField {...common} label="Motor" name="engine" placeholder="1.0" maxLength={20} />
          <SelectField {...common} label="Direção" name="steering" options={STEERINGS} allowEmpty />
          <TextField {...common} label="Final da placa" name="plate_final" inputMode="numeric" placeholder="7" maxLength={1} />
          <label className="flex items-center gap-3 self-end rounded-lg border border-line px-3.5 py-2.5 text-sm font-semibold text-navy">
            <input type="checkbox" name="accepts_trade" defaultChecked={raw.fields.accepts_trade === "on"} className="h-4 w-4 accent-[#2f73a9]" />
            Aceita troca
          </label>
        </div>
      </Card>

      <Card title="Opcionais">
        <fieldset>
          <legend className="sr-only">Opcionais do veículo</legend>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURE_OPTIONS.map((feature) => (
              <label key={feature} className="flex items-center gap-3 rounded-lg border border-line px-3.5 py-2.5 text-sm text-ink">
                <input type="checkbox" name="features" value={feature} defaultChecked={raw.features.includes(feature)} className="h-4 w-4 accent-[#2f73a9]" />
                {feature}
              </label>
            ))}
          </div>
        </fieldset>
      </Card>

      <Card title="Descrição e anúncio">
        <div className="space-y-5">
          <FieldShell id="f-description" label="Descrição" error={errors.description} hint="Detalhes do carro, histórico, observações. Máximo de 4000 caracteres.">
            <textarea
              id="f-description"
              name="description"
              rows={6}
              defaultValue={raw.fields.description ?? ""}
              aria-invalid={errors.description ? true : undefined}
              aria-describedby={describedBy("f-description", errors.description, "x")}
              className={inputClass}
            />
          </FieldShell>
          <TextField {...common} label="Link do anúncio na OLX" name="olx_url" inputMode="url" placeholder="https://ba.olx.com.br/..." hint="Opcional. Se preencher, o site mostra o botão “Ver este anúncio na OLX” na página do carro." />
        </div>
      </Card>

      {!vehicle ? (
        <Card title="Fotos">
          <p className="text-sm text-muted">
            Escolha as fotos agora: elas são enviadas logo depois que você clicar em Cadastrar. A primeira foto é a capa.
            JPG, PNG ou WebP, até 10 MB cada, no máximo {MAX_FILES}.
          </p>

          <div className="mt-4">
            <label
              htmlFor="photo-input"
              className={`inline-flex cursor-pointer items-center rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#275f8c] ${
                locked ? "pointer-events-none opacity-60" : ""
              }`}
            >
              {files.length > 0 ? "Adicionar mais fotos" : "Escolher fotos"}
            </label>
            <input
              id="photo-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={locked}
              className="sr-only"
              onChange={(event) => {
                addFiles(event.target.files);
                event.target.value = "";
              }}
            />
          </div>

          {photoProblems.length > 0 ? (
            <ul role="alert" className="mt-4 space-y-1 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {photoProblems.map((problem) => <li key={problem}>{problem}</li>)}
            </ul>
          ) : null}

          {files.length > 0 ? (
            <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {files.map((file, index) => (
                <li key={`${file.name}-${file.size}-${index}`} className="overflow-hidden rounded-xl border border-line">
                  <div className="relative aspect-[4/3] bg-surface">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={previews[index]} alt={`Foto ${index + 1}`} className="h-full w-full object-cover" />
                    {index === 0 ? (
                      <span className="absolute left-2 top-2 rounded-full bg-navy px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                        Capa
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1.5 p-2.5">
                    {index !== 0 ? (
                      <button
                        type="button"
                        onClick={() => makeCover(index)}
                        disabled={locked}
                        className="rounded-md border border-line bg-white px-2 py-1 text-xs font-semibold text-navy transition-colors hover:bg-surface disabled:opacity-40"
                      >
                        Definir capa
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      disabled={locked}
                      className="rounded-md border border-line bg-white px-2 py-1 text-xs font-semibold text-navy transition-colors hover:bg-surface disabled:opacity-40"
                    >
                      Remover
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
        </Card>
      ) : null}

      <Card title="Publicação">
        <div className="grid gap-5 sm:grid-cols-3">
          <SelectField
            {...common}
            label="Situação"
            name="status"
            required
            options={STATUSES}
            hint="Publicado aparece no site assim que você cadastrar. Rascunho fica escondido."
          />
          <SelectField {...common} label="Disponibilidade" name="availability" required options={AVAILABILITIES} />
          <label className="flex items-center gap-3 self-end rounded-lg border border-line px-3.5 py-2.5 text-sm font-semibold text-navy">
            <input type="checkbox" name="featured" defaultChecked={raw.fields.featured === "on"} className="h-4 w-4 accent-[#2f73a9]" />
            Marcar como destaque
          </label>
        </div>
      </Card>

      {upload.failures.length > 0 && upload.doneId ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <p className="font-semibold">O veículo foi cadastrado, mas algumas fotos não foram enviadas:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {upload.failures.map((failure) => <li key={failure}>{failure}</li>)}
          </ul>
          <Link
            href={`/admin/veiculos/${upload.doneId}?novo=1`}
            className="mt-3 inline-block rounded-lg bg-navy px-4 py-2 font-semibold text-white"
          >
            Abrir o veículo e enviar as fotos de novo
          </Link>
        </div>
      ) : null}

      <div className="sticky bottom-0 -mx-5 border-t border-line bg-white/90 px-5 py-4 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-h-5 text-sm" aria-live="polite">
            {errors.form ? <p role="alert" className="font-medium text-red-600">{errors.form}</p> : null}
            {!errors.form && Object.keys(errors).length > 0 ? (
              <p role="alert" className="font-medium text-red-600">Corrija os campos destacados e salve de novo.</p>
            ) : null}
            {state.message ? <p className="font-medium text-emerald-700">{state.message}</p> : null}
            {upload.running ? <p className="font-medium text-brand">{upload.message}</p> : null}
          </div>
          <div className="flex gap-3">
            <Link href="/admin" className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-surface">
              Voltar
            </Link>
            <button
              type="submit"
              disabled={locked}
              className="rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#275f8c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending
                ? "Salvando..."
                : upload.running
                  ? "Enviando fotos..."
                  : vehicle
                    ? "Salvar alterações"
                    : "Cadastrar veículo"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}