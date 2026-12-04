"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Cambia el color de fondo y de texto según la sección visible (atributos data-sky y data-ink).
export function SkyController() {
  useEffect(() => {
    const raiz = document.querySelector<HTMLElement>("[data-costa]");
    if (!raiz) return;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const triggers = gsap.utils.toArray<HTMLElement>("[data-sky]").map((seccion) =>
      ScrollTrigger.create({
        trigger: seccion,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: ({ isActive }) => {
          if (!isActive) return;
          gsap.to(raiz, {
            "--sky": seccion.dataset.sky,
            "--ink": seccion.dataset.ink,
            duration: reducido ? 0 : 0.9,
            ease: "power1.inOut",
            overwrite: true,
          });
        },
      }),
    );

    return () => triggers.forEach((t) => t.kill());
  }, []);

  return null;
}
