import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "whatsapp" | "glass" | "dark" | "outline";
type Size = "md" | "sm";

interface ButtonLinkProps {
  href: string;
  variant?: Variant;
  size?: Size;
  /** Abre em nova aba com rel seguro. Use para WhatsApp e links externos. */
  external?: boolean;
  className?: string;
  children: ReactNode;
}

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap " +
  "transition-[transform,background-color,border-color,color] duration-200 ease-out " +
  "active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-[#275f8c] focus-visible:outline-brand",
  whatsapp: "bg-whatsapp text-white hover:bg-whatsapp-hover focus-visible:outline-whatsapp",
  glass:
    "border border-white/35 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20 focus-visible:outline-white",
  dark: "border border-white/20 bg-[#363d49] text-white hover:bg-[#434b59] focus-visible:outline-white",
  outline: "border border-line bg-white text-navy hover:bg-surface focus-visible:outline-brand",
};

const SIZES: Record<Size, string> = {
  md: "px-5 py-3 text-sm",
  sm: "px-4 py-2 text-[13px]",
};

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  external = false,
  className = "",
  children,
}: ButtonLinkProps) {
  const classes = `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

  // Links de e-mail abrem o aplicativo de e-mail, sem abrir aba nova.
  if (href.startsWith("mailto:")) {
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    );
  }

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}