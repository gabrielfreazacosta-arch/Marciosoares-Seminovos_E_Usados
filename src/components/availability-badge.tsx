import type { Availability } from "@/lib/vehicle-options";

const STYLES: Record<Availability, { label: string; className: string }> = {
  available: { label: "Disponível", className: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  reserved: { label: "Reservado", className: "bg-amber-50 text-amber-800 ring-amber-200" },
  sold: { label: "Vendido", className: "bg-slate-100 text-slate-700 ring-slate-300" },
};

export function AvailabilityBadge({ availability }: { availability: Availability }) {
  const style = STYLES[availability];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] ring-1 ring-inset ${style.className}`}
    >
      {style.label}
    </span>
  );
}