"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";

export type LightboxImage = { url: string; alt: string };

type PhotoLightboxProps = {
  images: LightboxImage[];
  startIndex: number;
  onClose: () => void;
  /** Use true no painel: fotos de rascunho precisam do cookie de login, que o otimizador do Next não envia. */
  unoptimized?: boolean;
};

const ZOOM_SCALE = 2.4;

const iconButton =
  "grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white";

export function PhotoLightbox({ images, startIndex, onClose, unoptimized = false }: PhotoLightboxProps) {
  const count = images.length;
  const [index, setIndex] = useState(startIndex);
  const [zoomed, setZoomed] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const drag = useRef<{ startX: number; startY: number; originX: number; originY: number; moved: boolean } | null>(
    null,
  );

  const resetZoom = useCallback(() => {
    setZoomed(false);
    setOffset({ x: 0, y: 0 });
  }, []);

  const step = useCallback(
    (delta: number) => {
      setIndex((current) => (((current + delta) % count) + count) % count);
      resetZoom();
    },
    [count, resetZoom],
  );

  const select = (position: number) => {
    setIndex(position);
    resetZoom();
  };

  const toggleZoom = () => {
    setZoomed((current) => !current);
    setOffset({ x: 0, y: 0 });
  };

  // Trava a rolagem da página e devolve o foco ao botão que abriu a galeria.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  // Teclado: Esc fecha, setas trocam de foto, Tab fica preso dentro da galeria.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft") {
        step(-1);
      } else if (event.key === "ArrowRight") {
        step(1);
      } else if (event.key === "Tab") {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>("button:not([disabled])");
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, step]);

  // Mantém a miniatura da foto atual visível.
  useEffect(() => {
    thumbRefs.current[index]?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [index]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y,
      moved: false,
    };
    setDragging(true);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) current.moved = true;
    if (zoomed && current.moved) setOffset({ x: current.originX + dx, y: current.originY + dy });
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    drag.current = null;
    setDragging(false);
    if (!current) return;

    if (!current.moved) {
      toggleZoom();
      return;
    }
    const dx = event.clientX - current.startX;
    if (!zoomed && Math.abs(dx) > 60) step(dx > 0 ? -1 : 1);
  }

  function onPointerCancel() {
    drag.current = null;
    setDragging(false);
  }

  const current = images[index];
  const stageCursor = zoomed ? (dragging ? "cursor-grabbing" : "cursor-zoom-out") : "cursor-zoom-in";

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Galeria de fotos"
      className="fixed inset-0 z-[100] flex flex-col bg-black/95 text-white"
    >
      <div className="flex items-center justify-between px-4 py-3">
        <p className="text-sm font-semibold" aria-live="polite">
          {index + 1} / {count}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={toggleZoom} aria-label={zoomed ? "Reduzir foto" : "Ampliar foto"} className={iconButton}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3M8 11h6" />
              {zoomed ? null : <path d="M11 8v6" />}
            </svg>
          </button>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Fechar galeria" className={iconButton}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div className="relative min-h-0 flex-1">
        <div
          className={`absolute inset-0 touch-none select-none overflow-hidden ${stageCursor}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
        >
          <div
            className={`absolute inset-0 ${dragging ? "" : "transition-transform duration-200 ease-out motion-reduce:transition-none"}`}
            style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoomed ? ZOOM_SCALE : 1})` }}
          >
            <Image
       key={current.url}
              src={current.url}
              alt={current.alt}
              fill
              priority
              sizes="100vw"
              unoptimized={unoptimized}
              draggable={false}
              className="object-contain"
            />
          </div>
        </div>

        {count > 1 ? (
          <>
            <button type="button" aria-label="Foto anterior" onClick={() => step(-1)} className={`${iconButton} absolute left-3 top-1/2 z-10 h-12 w-12 -translate-y-1/2`}>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button type="button" aria-label="Próxima foto" onClick={() => step(1)} className={`${iconButton} absolute right-3 top-1/2 z-10 h-12 w-12 -translate-y-1/2`}>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <ul className="flex gap-2 overflow-x-auto px-4 py-3">
          {images.map((image, position) => (
            <li key={image.url} className="mx-auto shrink-0 first:ml-auto last:mr-auto">
              <button
                type="button"
                ref={(element) => {
                  thumbRefs.current[position] = element;
                }}
                aria-label={`Ver foto ${position + 1}`}
                aria-current={position === index}
                onClick={() => select(position)}
  className={`relative block h-14 w-20 overflow-hidden rounded-lg border-2 transition-all focus-visible:outline-2 focus-visible:outline-white ${
                  position === index ? "border-white" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <Image src={image.url} alt="" fill sizes="80px" unoptimized={unoptimized} className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>,
    document.body,
  );
}