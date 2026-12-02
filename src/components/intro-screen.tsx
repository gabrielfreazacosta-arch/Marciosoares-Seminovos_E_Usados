"use client";

import { useEffect } from "react";
import { CarIcon } from "@/components/icons";

export function IntroScreen() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.hasAttribute("data-intro")) return;

    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    window.scrollTo(0, 0);

    const unlock = window.setTimeout(() => {
      root.style.overflow = previousOverflow;
    }, 2950);
    const clear = window.setTimeout(() => root.removeAttribute("data-intro"), 6000);

    return () => {
      window.clearTimeout(unlock);
      window.clearTimeout(clear);
      root.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <div className="intro" aria-hidden="true">
      <div className="intro-door intro-door-left" />
      <div className="intro-door intro-door-right" />
      <div className="intro-center">
        <span className="intro-emblem">
          <CarIcon className="h-9 w-9" />
        </span>
        <p className="intro-name">
          Marcio <span className="intro-accent">Soares</span>
        </p>
        <p className="intro-tagline">Seminovos e Usados</p>
        <span className="intro-road">
          <span className="intro-road-fill" />
          <span className="intro-car">
            <CarIcon className="h-4 w-4" />
          </span>
        </span>
      </div>
    </div>
  );
}