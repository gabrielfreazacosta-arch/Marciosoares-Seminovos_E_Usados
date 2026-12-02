import Link from "next/link";
import { Container } from "@/components/container";
import { Reveal } from "@/components/reveal";
import { DEFAULT_FILTERS, catalogHref } from "@/lib/catalog";
import { getShortcutCounts } from "@/lib/vehicles";

type Chip = { label: string; count: number; href: string };

/** Atalhos calculados dos carros publicados: só aparece o que tem ao menos um veículo. */
export async function Shortcuts() {
  const counts = await getShortcutCounts();
  if (!counts) return null;

  const base = { ...DEFAULT_FILTERS, onlyAvailable: true };
  const chips: Chip[] = [];

  let previous = 0;
  for (const [limit, count] of [
    [40000, counts.upTo40],
    [60000, counts.upTo60],
    [80000, counts.upTo80],
  ] as const) {
    if (count > previous) {
      chips.push({ label: `Até R$ ${limit / 1000} mil`, count, href: catalogHref({ ...base, priceMax: limit }) });
      previous = count;
    }
  }

  if (counts.automatic > 0) {
    chips.push({ label: "Automáticos", count: counts.automatic, href: catalogHref({ ...base, transmission: "automatic" }) });
  }

  for (const [label, category, count] of [
    ["Hatch", "hatch", counts.hatch],
    ["Sedã", "sedan", counts.sedan],
    ["SUV", "suv", counts.suv],
    ["Picape", "pickup", counts.pickup],
  ] as const) {
    if (count > 0) chips.push({ label, count, href: catalogHref({ ...base, category }) });
  }

  if (chips.length === 0) return null;

  return (
    <section aria-label="Atalhos de busca" className="border-b border-line bg-surface py-6">
      <Container>
        <Reveal>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">Encontre pelo seu perfil</p>
          <ul className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {chips.map((chip) => (
              <li key={chip.label} className="shrink-0">
                <Link
                  href={chip.href}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-navy transition-colors hover:border-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  {chip.label}
                  <span className="rounded-full bg-surface px-2 py-0.5 text-xs font-bold text-muted">{chip.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}