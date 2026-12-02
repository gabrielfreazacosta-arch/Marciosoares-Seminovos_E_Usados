interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  id?: string;
  tone?: "light" | "dark";
  className?: string;
}

export function SectionHeading({ eyebrow, title, id, tone = "light", className = "" }: SectionHeadingProps) {
  const dark = tone === "dark";

  return (
    <div className={className}>
      <p
        className={`text-[11px] font-bold uppercase tracking-[0.18em] ${
          dark ? "text-[#5aa0d3]" : "text-brand"
        }`}
      >
        {eyebrow}
      </p>
      <h2
        id={id}
        className={`mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl ${
          dark ? "text-white" : "text-navy"
        }`}
      >
        {title}
      </h2>
    </div>
  );
}