import type { ReactNode } from "react";
import { CarIcon } from "@/components/icons";

interface EmptyStateProps {
  title: string;
  description: string;
  children?: ReactNode;
}

export function EmptyState({ title, description, children }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-line bg-surface px-6 py-12 text-center sm:py-14">
      <CarIcon className="mx-auto h-7 w-7 text-muted" />
      <h3 className="mt-4 font-display text-base font-bold text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      {children ? <div className="mt-6 flex justify-center">{children}</div> : null}
    </div>
  );
}