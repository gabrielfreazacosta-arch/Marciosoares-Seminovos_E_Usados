"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { inputClass, labelClass } from "@/components/admin/form-styles";
import { CloseIcon, SearchIcon } from "@/components/icons";
import {
  DEFAULT_FILTERS,
  KM_MAX_OPTIONS,
  PRICE_MAX_OPTIONS,
  SORT_OPTIONS,
  YEAR_OFFSETS,
  activeFilterChips,
  filtersToSearchParams,
  type CatalogFilters,
  type CatalogSort,
  type CatalogTransmission,
} from "@/lib/catalog";
import { CATEGORIES, FUELS, type Category, type Fuel } from "@/lib/vehicle-options";

type Brand = { brand: string; total: number };

type CatalogShellProps = {
  filters: CatalogFilters;
  brands: Brand[];
  total: number;
  children: ReactNode;
};

function SelectField({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className={inputClass}>
        {children}
      </select>
    </div>
  );
}

const searchClass =
  "block w-full rounded-lg border border-line bg-white py-2.5 pl-10 pr-3.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-brand focus:outline-2 focus:outline-brand/25";

export function CatalogShell({ filters, brands, total, children }: CatalogShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<CatalogFilters>(filters);
  const [q, setQ] = useState(filters.q);
  const latest = useRef<CatalogFilters>(filters);
  const appliedQ = useRef(filters.q);
  const closeRef = useRef<HTMLButtonElement>(null);

  const serialized = filtersToSearchParams(filters).toString();
  const thisYear = new Date().getFullYear();
  const activeCount = activeFilterChips(draft).length;

  function push(next: CatalogFilters) {
    const query = filtersToSearchParams(next).toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  }

  function change(changes: Partial<CatalogFilters>) {
    latest.current = { ...latest.current, ...changes };
    setDraft(latest.current);
    push(latest.current);
  }

  function clearAll() {
    latest.current = DEFAULT_FILTERS;
    appliedQ.current = "";
    setDraft(DEFAULT_FILTERS);
    setQ("");
    push(DEFAULT_FILTERS);
  }

  // Sincroniza quando a URL muda por fora (por exemplo, ao remover um chip de filtro).
  useEffect(() => {
    latest.current = filters;
    setDraft(filters);
    const typing = document.activeElement?.id === "catalog-q";
    if (filters.q !== appliedQ.current && !typing) {
      appliedQ.current = filters.q;
      setQ(filters.q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialized]);

  // Busca por texto: espera o cliente parar de digitar.
  useEffect(() => {
    const value = q.trim();
    if (value === appliedQ.current) return;
    const timer = window.setTimeout(() => {
      appliedQ.current = value;
      latest.current = { ...latest.current, q: value };
      push(latest.current);
    }, 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  // Gaveta de filtros no celular: trava a rolagem e fecha com Esc.
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8">
      {isPending ? (
        <div
          role="progressbar"
          aria-label="Atualizando resultados"
          className="fixed inset-x-0 top-0 z-[80] h-0.5 overflow-hidden bg-brand/20"
        >
          <div className="catalog-progress h-full w-1/3 bg-brand" />
        </div>
      ) : null}

      <div className="mb-5 flex items-center gap-3 lg:col-span-2">
        <div className="relative flex-1">
          <label htmlFor="catalog-q" className="sr-only">
            Buscar veículo
          </label>
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id="catalog-q"
            type="search"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Buscar por marca ou modelo"
            maxLength={60}
            autoComplete="off"
            className={searchClass}
          />
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="catalog-filters"
          className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
            <circle cx="16" cy="6" r="2" />
            <circle cx="10" cy="12" r="2" />
            <circle cx="18" cy="18" r="2" />
          </svg>
          Filtros
          {activeCount > 0 ? (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">
              {activeCount}
            </span>
          ) : null}
        </button>
      </div>

      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-[60] bg-black/40 transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        id="catalog-filters"
        aria-label="Filtros"
        className={`fixed inset-x-0 bottom-0 z-[70] max-h-[85svh] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl transition-[transform,visibility] duration-300 ease-out motion-reduce:transition-none lg:sticky lg:inset-x-auto lg:bottom-auto lg:top-24 lg:z-auto lg:max-h-[calc(100svh-7rem)] lg:self-start lg:rounded-2xl lg:border lg:border-line lg:shadow-none ${
          open ? "visible translate-y-0" : "invisible translate-y-full lg:visible lg:translate-y-0"
        }`}
      >
        <div className="flex items-center justify-between lg:hidden">
          <h2 className="font-display text-lg font-bold text-navy">Filtros</h2>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Fechar filtros"
            className="grid h-10 w-10 place-items-center rounded-lg text-navy hover:bg-surface"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
        <h2 className="hidden font-display text-base font-bold text-navy lg:block">Filtrar</h2>

        <div className="mt-4 space-y-4">
          <SelectField id="f-sort" label="Ordenar por" value={draft.sort} onChange={(value) => change({ sort: value as CatalogSort })}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>

          <SelectField id="f-brand" label="Marca" value={draft.brand} onChange={(value) => change({ brand: value })}>
            <option value="">Todas</option>
            {brands.map((item) => (
              <option key={item.brand} value={item.brand}>
                {item.brand} ({item.total})
              </option>
            ))}
          </SelectField>

          <SelectField
            id="f-price"
            label="Preço até"
            value={draft.priceMax === null ? "" : String(draft.priceMax)}
            onChange={(value) => change({ priceMax: value === "" ? null : Number(value) })}
          >
            <option value="">Qualquer</option>
            {PRICE_MAX_OPTIONS.map((price) => (
              <option key={price} value={price}>
                R$ {price / 1000} mil
              </option>
            ))}
          </SelectField>

          <SelectField
            id="f-year"
            label="Ano a partir de"
            value={draft.yearMin === null ? "" : String(draft.yearMin)}
            onChange={(value) => change({ yearMin: value === "" ? null : Number(value) })}
          >
            <option value="">Qualquer</option>
            {YEAR_OFFSETS.map((offset) => (
              <option key={offset} value={thisYear - offset}>
                {thisYear - offset}
              </option>
            ))}
          </SelectField>

          <SelectField
            id="f-km"
            label="Quilometragem até"
            value={draft.kmMax === null ? "" : String(draft.kmMax)}
            onChange={(value) => change({ kmMax: value === "" ? null : Number(value) })}
          >
            <option value="">Qualquer</option>
            {KM_MAX_OPTIONS.map((km) => (
              <option key={km} value={km}>
                {km / 1000} mil km
              </option>
            ))}
          </SelectField>

          <SelectField
            id="f-transmission"
            label="Câmbio"
            value={draft.transmission}
            onChange={(value) => change({ transmission: value as CatalogTransmission })}
          >
            <option value="">Qualquer</option>
            <option value="manual">Manual</option>
            <option value="automatic">Automático (inclui CVT e automatizado)</option>
          </SelectField>

          <SelectField id="f-fuel" label="Combustível" value={draft.fuel} onChange={(value) => change({ fuel: value as "" | Fuel })}>
            <option value="">Qualquer</option>
            {FUELS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>

          <SelectField
            id="f-category"
            label="Categoria"
            value={draft.category}
            onChange={(value) => change({ category: value as "" | Category })}
          >
            <option value="">Todas</option>
            {CATEGORIES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>

          <label className="flex items-center gap-3 rounded-lg border border-line px-3.5 py-2.5 text-sm font-semibold text-navy">
            <input
              type="checkbox"
              checked={draft.onlyAvailable}
              onChange={(event) => change({ onlyAvailable: event.target.checked })}
              className="h-4 w-4 accent-[#2f73a9]"
            />
            Só disponíveis
          </label>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={clearAll}
            className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-surface"
          >
            Limpar
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex-1 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#275f8c] lg:hidden"
          >
            Ver {total} {total === 1 ? "veículo" : "veículos"}
          </button>
        </div>
      </aside>

      <div aria-busy={isPending} className={`transition-opacity duration-200 ${isPending ? "opacity-60" : "opacity-100"}`}>
        {children}
      </div>
    </div>
  );
}