import type { Metadata } from "next";
import Link from "next/link";
import { quickUpdateAction } from "@/app/admin/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { inputClass, labelClass } from "@/components/admin/form-styles";
import { AvailabilityBadge } from "@/components/availability-badge";
import { ADMIN_SORT_OPTIONS, hasAdminFilters, parseAdminFilters } from "@/lib/admin-filters";
import { requireUser } from "@/lib/auth";
import { formatKm, formatPrice, formatYears, vehicleTitle } from "@/lib/format";
import { AVAILABILITIES, STATUSES, labelOf } from "@/lib/vehicle-options";
import { getAdminCounts, searchAllVehicles } from "@/lib/vehicles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Painel",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function QuickButton({
  id,
  field,
  value,
  active,
  children,
}: {
  id: string;
  field: string;
  value: string;
  active?: boolean;
  children: string;
}) {
  return (
    <form action={quickUpdateAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="field" value={field} />
      <input type="hidden" name="value" value={value} />
      <button
        type="submit"
        disabled={active}
        className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
          active
            ? "cursor-default border-navy bg-navy text-white"
            : "border-line bg-white text-navy hover:bg-surface"
        }`}
      >
        {children}
      </button>
    </form>
  );
}

export default async function AdminPage({ searchParams }: PageProps) {
  const user = await requireUser();
  const filters = parseAdminFilters(await searchParams);
  const [vehicles, counts] = await Promise.all([searchAllVehicles(filters), getAdminCounts()]);

  const filtered = hasAdminFilters(filters);
  // Recria o formulário quando a URL muda, para os campos refletirem os filtros atuais.
  const formKey = JSON.stringify(filters);

  return (
    <AdminShell user={user}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-navy">Veículos</h1>
          <p className="mt-1 text-sm text-muted">
            {counts.total} no total · {counts.published} publicados · {counts.draft} rascunhos · {counts.sold} vendidos
            {counts.noPhotos > 0 ? ` · ${counts.noPhotos} sem fotos` : ""}
          </p>
        </div>
        <Link
          href="/admin/veiculos/novo"
          className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#275f8c]"
        >
          Novo veículo
        </Link>
      </div>

      {counts.total > 0 ? (
        <form
          key={formKey}
          method="get"
          action="/admin"
          className="mt-6 rounded-2xl border border-line bg-white p-4 sm:p-5"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
            <div>
              <label htmlFor="admin-q" className={labelClass}>
                Buscar
              </label>
              <input
                id="admin-q"
                name="q"
                type="search"
                defaultValue={filters.q}
                placeholder="Marca, modelo, versão ou cor"
                maxLength={60}
                autoComplete="off"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="admin-situacao" className={labelClass}>
                Situação
              </label>
              <select id="admin-situacao" name="situacao" defaultValue={filters.status} className={inputClass}>
                <option value="">Todas</option>
                {STATUSES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="admin-disp" className={labelClass}>
                Disponibilidade
              </label>
              <select id="admin-disp" name="disp" defaultValue={filters.availability} className={inputClass}>
                <option value="">Todas</option>
                {AVAILABILITIES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="admin-ordem" className={labelClass}>
                Ordenar por
              </label>
              <select id="admin-ordem" name="ordem" defaultValue={filters.sort} className={inputClass}>
                {ADMIN_SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-navy">
              <input
                type="checkbox"
                name="semfotos"
                value="1"
                defaultChecked={filters.noPhotos}
                className="h-4 w-4 accent-[#2f73a9]"
              />
              Só sem fotos
            </label>
            <button
              type="submit"
              className="rounded-lg bg-navy px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0e2d48]"
            >
              Filtrar
            </button>
            {filtered ? (
              <Link href="/admin" className="text-sm font-semibold text-muted underline-offset-4 hover:underline">
                Limpar filtros
              </Link>
            ) : null}
            {filtered ? (
              <p className="ml-auto text-sm text-muted" aria-live="polite">
                Mostrando {vehicles.length} de {counts.total}
              </p>
            ) : null}
          </div>
        </form>
      ) : null}

      {counts.total === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <p className="font-display text-lg font-bold text-navy">Nenhum veículo cadastrado</p>
          <p className="mt-1 text-sm text-muted">Cadastre o primeiro veículo para ele aparecer no site.</p>
        </div>
      ) : vehicles.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <p className="font-display text-lg font-bold text-navy">Nenhum veículo com esses filtros</p>
          <p className="mt-1 text-sm text-muted">Mude a busca ou limpe os filtros para ver todos.</p>
          <Link
            href="/admin"
            className="mt-5 inline-block rounded-lg border border-line px-4 py-2 text-sm font-semibold text-navy transition-colors hover:bg-surface"
          >
            Limpar filtros
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {vehicles.map((vehicle) => (
            <li key={vehicle.id} className="rounded-2xl border border-line bg-white p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="h-36 w-full shrink-0 overflow-hidden rounded-xl bg-surface sm:h-28 sm:w-40">
                  {vehicle.coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={vehicle.coverUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full place-items-center text-xs text-muted">Sem foto</div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-navy">{vehicleTitle(vehicle)}</h2>
                    <AvailabilityBadge availability={vehicle.availability} />
                    <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
                      {labelOf(STATUSES, vehicle.status)}
                    </span>
                    {vehicle.featured ? (
                      <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-brand">
                        Destaque
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {formatYears(vehicle)} · {formatKm(vehicle.mileageKm)} · {vehicle.color} · {vehicle.images.length} foto(s)
                  </p>
                  <p className="mt-1 font-display text-lg font-extrabold text-navy">{formatPrice(vehicle.priceCents)}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/veiculos/${vehicle.id}`}
                      className="rounded-md bg-navy px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#0e2d48]"
                    >
                      Editar
                    </Link>
                    {vehicle.status === "published" ? (
                      <>
                        <QuickButton id={vehicle.id} field="status" value="draft">Despublicar</QuickButton>
                        <Link href={`/veiculos/${vehicle.slug}`} className="text-xs font-semibold text-brand underline-offset-4 hover:underline">
                          Ver no site
                        </Link>
                      </>
                    ) : (
                      <QuickButton id={vehicle.id} field="status" value="published">Publicar</QuickButton>
                    )}
                    <span className="mx-1 hidden h-4 w-px bg-line sm:block" aria-hidden="true" />
                    {AVAILABILITIES.map((option) => (
                      <QuickButton
                        key={option.value}
                        id={vehicle.id}
                        field="availability"
                        value={option.value}
                        active={vehicle.availability === option.value}
                      >
                        {option.label}
                      </QuickButton>
                    ))}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}