"use client";

import { useEffect, useRef, useState } from "react";

/** Chama `fn` uma vez quando o elemento entra na tela. Mede a posição em vez de usar IntersectionObserver,
 *  que não enxerga elemento totalmente recortado por clip-path. Devolve a função que cancela. */
function aoAparecer(alvos: HTMLElement[], fn: (e: HTMLElement) => void) {
  let faltam = alvos;
  const ver = () => {
    faltam = faltam.filter((e) => {
      if (e.getBoundingClientRect().top > innerHeight * Number(e.dataset.linha ?? 0.9)) return true;
      fn(e);
      return false;
    });
    if (!faltam.length) parar();
  };
  const parar = () => {
    removeEventListener("scroll", ver);
    removeEventListener("resize", ver);
  };
  addEventListener("scroll", ver, { passive: true });
  addEventListener("resize", ver);
  ver();
  return parar;
}

/** Liga a entrada dos elementos com `data-entra` quando aparecem na tela (estilos em globals.css). */
export function Entradas() {
  useEffect(() => aoAparecer([...document.querySelectorAll<HTMLElement>("[data-entra]")], (e) => { e.dataset.visto = ""; }), []);
  return null;
}

const formata = (v: number) => Math.round(v).toLocaleString("pt-BR");

/** Número que sobe até o valor. Começa já com a mesma quantidade de algarismos, para a frase não mudar de largura. */
export function Conta({ ate }: { ate: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(ate);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const de = 10 ** (String(ate).length - 1);
    let raf = 0;
    const parar = aoAparecer([ref.current!], () => {
      const t0 = performance.now();
      const passo = (t: number) => {
        const p = Math.min(1, Math.max(0, (t - t0) / 1400));
        setV(de + (ate - de) * (1 - (1 - p) ** 3));
        if (p < 1) raf = requestAnimationFrame(passo);
      };
      raf = requestAnimationFrame(passo);
    });
    return () => { parar(); cancelAnimationFrame(raf); };
  }, [ate]);

  return (
    <>
      <span className="sr-only">{formata(ate)}</span>
      <span ref={ref} aria-hidden="true" className="tabular-nums">{formata(v)}</span>
    </>
  );
}
