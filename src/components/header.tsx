"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/button-link";
import { CloseIcon, MenuIcon, WhatsAppIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { NAV_ITEMS, WHATSAPP_URL } from "@/lib/site";

function isActive(pathname: string, href: string): boolean {
  if (href.includes("#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
        scrolled
          ? "bg-white/80 shadow-[0_1px_16px_rgba(18,57,90,0.08)] backdrop-blur-md"
          : "bg-white"
      }`}
    >
      <div className="mx-auto flex h-[4.5rem] w-full max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          aria-label="Marcio Soares Seminovos e Usados, página inicial"
          className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          <Logo />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-8 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-2 text-sm font-semibold transition-colors duration-200 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:rounded-full after:bg-brand after:transition-transform after:duration-300 hover:text-navy hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand motion-reduce:after:transition-none ${
                  active ? "text-navy after:scale-x-100" : "text-muted after:scale-x-0"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <ButtonLink href={WHATSAPP_URL} external variant="whatsapp" size="sm" className="hidden lg:inline-flex">
            <WhatsAppIcon className="h-4 w-4" />
            WhatsApp
          </ButtonLink>

          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-lg text-navy transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <div
        id="menu-mobile"
        className={`absolute inset-x-0 top-full border-t border-line bg-white shadow-[0_12px_24px_rgba(18,57,90,0.08)] transition-[opacity,transform,visibility] duration-200 ease-out motion-reduce:transition-none lg:hidden ${
          menuOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <nav aria-label="Menu móvel" className="mx-auto flex max-w-6xl flex-col px-5 py-3 sm:px-8">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={`rounded-lg px-2 py-3.5 text-base font-semibold transition-colors hover:bg-surface ${
                  active ? "text-brand" : "text-navy"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <ButtonLink href={WHATSAPP_URL} external variant="whatsapp" className="mt-3 w-full">
            <WhatsAppIcon className="h-4 w-4" />
            Chamar no WhatsApp
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}