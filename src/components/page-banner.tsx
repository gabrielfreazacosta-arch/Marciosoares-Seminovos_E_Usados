import { Container } from "@/components/container";

interface PageBannerProps {
  eyebrow: string;
  title: string;
  description?: string;
}

export function PageBanner({ eyebrow, title, description }: PageBannerProps) {
  return (
    <section className="border-b border-line bg-surface py-14 sm:py-16">
      <Container>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">{eyebrow}</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-navy sm:text-5xl">
          {title}
        </h1>
        {description ? <p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">{description}</p> : null}
      </Container>
    </section>
  );
}