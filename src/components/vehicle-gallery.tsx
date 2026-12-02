"use client";

import Image from "next/image";
import { useCallback, useState, type KeyboardEvent, type TouchEvent } from "react";
import { CarIcon } from "@/components/icons";
import { PhotoLightbox, type LightboxImage } from "@/components/photo-lightbox";

export type GalleryImage = LightboxImage;

export function VehicleGallery({ images }: { images: GalleryImage[] }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const count = images.length;

  const go = useCallback((delta: number) => setIndex((current) => (current + delta + count) % count), [count]);

  if (count === 0) {
    return (
      <div className="grid aspect-[4/3] place-items-center rounded-2xl bg-surface text-muted">
        <CarIcon className="h-12 w-12" />
      </div>
    );
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  };

  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 40) go(delta > 0 ? -1 : 1);
    setTouchStartX(null);
  };

  const arrowClass =
    "absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-navy shadow transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-brand";

  return (
    <div>
      <div
        role="group"
        aria-roledescription="carrossel"
        aria-label="Fotos do veículo"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onTouchStart={(event) => setTouchStartX(event.touches[0].clientX)}
        onTouchEnd={onTouchEnd}
        className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <Image
          key={images[index].url}
          src={images[index].url}
          alt={images[index].alt}
          fill
          priority={index === 0}
          sizes="(min-width: 1024px) 700px, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
        />

        <button
          type="button"
          aria-label="Abrir foto em tela cheia"
          onClick={() => setOpen(true)}
          className="absolute inset-0 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-brand"
        />

        <span className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white opacity-90 transition-opacity group-hover:opacity-100">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3M11 8v6M8 11h6" />
          </svg>
          Ampliar
        </span>

        {count > 1 ? (
          <>
            <button type="button" aria-label="Foto anterior" onClick={() => go(-1)} className={`${arrowClass} left-3`}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button type="button" aria-label="Próxima foto" onClick={() => go(1)} className={`${arrowClass} right-3`}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <p className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
              {index + 1} / {count}
            </p>
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((image, position) => (
            <li key={image.url} className="shrink-0">
              <button
                type="button"
                aria-label={`Ver foto ${position + 1}`}
                aria-current={position === index}
                onClick={() => setIndex(position)}
                className={`relative block h-16 w-24 overflow-hidden rounded-lg border-2 transition-all focus-visible:outline-2 focus-visible:outline-brand ${
                  position === index ? "border-brand" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={image.url} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {open ? <PhotoLightbox images={images} startIndex={index} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}