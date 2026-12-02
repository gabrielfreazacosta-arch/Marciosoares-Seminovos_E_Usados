import { Container } from "@/components/container";

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="aspect-[4/3] animate-pulse bg-slate-200/70" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200/70" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200/70" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-slate-200/70" />
        <div className="mt-4 h-6 w-1/3 animate-pulse rounded bg-slate-200/70" />
      </div>
    </div>
  );
}

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Carregando veículos">
      <div className="border-b border-line bg-surface py-14 sm:py-16">
        <Container>
          <div className="h-3 w-20 animate-pulse rounded bg-slate-200/70" />
          <div className="mt-4 h-10 w-72 max-w-full animate-pulse rounded bg-slate-200/70" />
        </Container>
      </div>
      <section className="py-16 sm:py-20">
        <Container>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <li key={index}>
                <SkeletonCard />
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </div>
  );
}