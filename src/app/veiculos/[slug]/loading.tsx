import { Container } from "@/components/container";

export default function Loading() {
  return (
    <section aria-busy="true" aria-label="Carregando veículo" className="py-10 sm:py-14">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
          <div className="aspect-[4/3] animate-pulse rounded-2xl bg-slate-200/70" />
          <div className="space-y-4">
            <div className="h-6 w-24 animate-pulse rounded-full bg-slate-200/70" />
            <div className="h-9 w-3/4 animate-pulse rounded bg-slate-200/70" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200/70" />
            <div className="h-10 w-1/3 animate-pulse rounded bg-slate-200/70" />
            <div className="h-12 w-full animate-pulse rounded-lg bg-slate-200/70" />
          </div>
        </div>
      </Container>
    </section>
  );
}