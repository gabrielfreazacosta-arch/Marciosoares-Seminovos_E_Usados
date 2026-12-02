"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { AvailabilityBadge } from "@/components/availability-badge";
import { CarIcon, ExternalLinkIcon } from "@/components/icons";
import type { Availability } from "@/lib/vehicle-options";

export type FeaturedSlide = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  specs: string;
  price: string;
  imageUrl: string | null;
  imageAlt: string;
  availability: Availability;
  olxUrl: string | null;
};

const AUTOPLAY_MS = 6000;

const arrowClass =
  "absolute top-1/2 z-30 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-navy shadow-md transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-brand";

function Slide({ slide, active }: { slide: FeaturedSlide; active: boolean }) {
  return (
    <article
      aria-roledescription="slide"
      aria-hidden={!active}
      className="relative grid w-full shrink-0 md:grid-cols-[1.1fr_1fr]"
    >
      <div className="relative aspect-[4/3] bg-surface md:aspect-auto md:min-h-[22rem]">
        {slide.imageUrl ? (
          <Image
            src={slide.imageUrl}
            alt={slide.imageAlt}
            fill
            sizes="(min-width: 768px) 55vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center text-muted">
            <CarIcon className="h-12 w-12" />
          </div>
        )}
        <div className="absolute left-4 top-4">
          <AvailabilityBadge availability={slide.availability} />
        </div>
      </div>

      <div className="flex flex-col justify-center gap-2 p-6 sm:p-8 md:p-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">Em destaque</p>
        <h3 className="font-display text-2xl font-extrabold leading-tight text-navy sm:text-3xl">{slide.title}</h3>
        <p className="text-sm text-muted">{slide.subtitle}</p>
        {slide.specs ? <p className="text-sm text-muted">{slide.specs}</p> : null}
        <p className="mt-2 font-display text-3xl font-extrabold text-navy">{slide.price}</p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-white">
            Ver detalhes do carro
          </span>
          {slide.olxUrl ? (
            <a
              href={slide.olxUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={active ? 0 : -1}
              className="relative z-20 inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-3 text-sm font-semibold text-navy transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Ver este anúncio na OLX
              <ExternalLinkIcon className="h-4 w-4" />
            </a>
          ) : null}
        </div>
      </div>

      {/* Link que cobre o slide inteiro: clicar em qualquer parte abre o anúncio do carro no site. */}
      <Link
        href={`/veiculos/${slide.slug}`}
        aria-label={`Ver ${slide.title}`}
        tabIndex={active ? 0 : -1}
        className="absolute inset-0 z-10 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand"
      />
    </article>
  );
}

export function FeaturedCarousel({ slides }: { slides: FeaturedSlide[] }) {
  const count = slides.length;
  const multiple = count > 1;

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const go = useCallback((delta: number) => setIndex((current) => (current + delta + count) % count), [count]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(media.matches);
    const onChange = () => setReduceMotion(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const autoplayOn = multiple && !paused && !reduceMotion;

  // Troca sozinho, mas para quando o mouse ou o teclado estão no carrossel. Reinicia a contagem a cada troca.
  useEffect(() => {
    if (!autoplayOn || interacting) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) go(1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [autoplayOn, interacting, go, index]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!multiple) return;
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  }

  function onTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null || !multiple) return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 50) go(delta > 0 ? -1 : 1);
  }

  return (
    <div
      role="group"
      aria-roledescription="carrossel"
      aria-label="Veículos em destaque"
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)}
      onBlur={() => setInteracting(false)}
      onKeyDown={onKeyDown}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0].clientX;
      }}
      onTouchEnd={onTouchEnd}
      className="touch-pan-y"
    >
      <div className="relative overflow-hidden rounded-3xl border border-line bg-white shadow-[0_20px_40px_-28px_rgba(18,57,90,0.35)]">
        <div
          aria-live={autoplayOn ? "off" : "polite"}
          className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((slide, position) => (
            <Slide key={slide.id} slide={slide} active={position === index} />
          ))}
        </div>

        {multiple ? (
          <>
            <button type="button" aria-label="Carro anterior" onClick={() => go(-1)} className={`${arrowClass} left-3`}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button type="button" aria-label="Próximo carro" onClick={() => go(1)} className={`${arrowClass} right-3`}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </>
        ) : null}
      </div>

      {multiple ? (
        <div className="mt-4 flex items-center justify-between gap-4">
          <ul className="flex items-center">
            {slides.map((slide, position) => (
              <li key={slide.id}>
                <button
                  type="button"
                  aria-label={`Ir para ${slide.title}`}
                  aria-current={position === index}
                  onClick={() => setIndex(position)}
                  className="grid h-7 w-7 place-items-center focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <span
                    className={`h-2 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                      position === index ? "w-6 bg-brand" : "w-2 bg-slate-300"
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <p className="text-xs font-semibold text-muted" aria-hidden="true">
              {index + 1} / {count}
            </p>
            {!reduceMotion ? (
              <button
                type="button"
                onClick={() => setPaused((current) => !current)}
                aria-label={autoplayOn ? "Pausar a troca automática" : "Retomar a troca automática"}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-brand"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                  {autoplayOn ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}
                </svg>
                {autoplayOn ? "Pausar" : "Reproduzir"}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}