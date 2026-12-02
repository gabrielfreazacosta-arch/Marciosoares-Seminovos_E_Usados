"use client";

import Image from "next/image";
import { useState, type MouseEvent } from "react";

const MAX_PREVIEW = 5;

type CardImageProps = {
  urls: string[];
  alt: string;
  grayscale: boolean;
};

/** Foto do card: passando o mouse, troca de foto conforme a posição horizontal do cursor. */
export function CardImage({ urls, alt, grayscale }: CardImageProps) {
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);

  const shown = urls.slice(0, MAX_PREVIEW);
  const count = shown.length;
  // As fotos extras só carregam depois do primeiro mouse em cima, para não pesar a lista.
  const rendered = active ? shown : shown.slice(0, 1);

  function onMouseMove(event: MouseEvent<HTMLDivElement>) {
    if (count < 2) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    setIndex(Math.min(count - 1, Math.max(0, Math.floor(ratio * count))));
  }

  return (
    <div
      className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
      onMouseEnter={() => setActive(true)}
      onMouseMove={onMouseMove}
      onMouseLeave={() => setIndex(0)}
    >
      {rendered.map((url, position) => (
        <Image
          key={url}
          src={url}
          alt={position === 0 ? alt : ""}
          fill
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          className={`object-cover transition-opacity duration-200 motion-reduce:transition-none ${
            position === index ? "opacity-100" : "opacity-0"
          } ${grayscale ? "grayscale" : ""}`}
        />
      ))}

      {count > 1 ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 bottom-3 flex gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        >
          {shown.map((url, position) => (
            <span
              key={url}
              className={`h-1 flex-1 rounded-full ${position === index ? "bg-white" : "bg-white/45"}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}