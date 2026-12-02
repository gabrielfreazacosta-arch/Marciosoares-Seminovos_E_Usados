import { CarIcon } from "@/components/icons";

interface LogoProps {
  variant?: "default" | "inverse";
}

export function Logo({ variant = "default" }: LogoProps) {
  const inverse = variant === "inverse";

  return (
    <span className="flex items-center gap-2.5">
      <span
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${
          inverse ? "bg-white text-navy" : "bg-navy text-white"
        }`}
      >
        <CarIcon className="h-5 w-5" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.2rem] font-extrabold tracking-tight sm:text-[1.3rem]">
          <span className={inverse ? "text-white" : "text-navy"}>Marcio</span>{" "}
          <span className={inverse ? "text-[#5aa0d3]" : "text-brand"}>Soares</span>
        </span>
        <span
          className={`mt-1 text-[0.78rem] font-semibold tracking-[0.03em] ${
            inverse ? "text-white/70" : "text-muted"
          }`}
        >
          Seminovos e Usados
        </span>
      </span>
    </span>
  );
}