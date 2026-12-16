"use client";

import { useEffect, useRef } from "react";
import { arquivo } from "@/lib/arquivo";

export type Passo = { nome: string; texto: string };

/** Passo a passo com o caminhão andando na estrada conforme a página rola.
 *  No celular a estrada gruda embaixo do cabeçalho enquanto os passos sobem. */
export function Passos({ passos }: { passos: Passo[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const raiz = ref.current!, lista = raiz.querySelector("ol")!, itens = [...lista.children] as HTMLElement[];
    const ver = () => {
      const r = lista.getBoundingClientRect(), vh = innerHeight;
      const p = innerWidth >= 1024 ? (vh * 0.88 - r.top) / (vh * 0.5) : (vh * 0.62 - r.top) / r.height;
      const v = Math.min(1, Math.max(0, p));
      raiz.style.setProperty("--p", String(v));
      itens.forEach((li, i) => li.toggleAttribute("data-ativo", v > (i / itens.length) * 1.05 + 0.03));
    };
    ver();
    addEventListener("scroll", ver, { passive: true });
    addEventListener("resize", ver);
    return () => { removeEventListener("scroll", ver); removeEventListener("resize", ver); };
  }, []);

  return (
    <div className="passos" ref={ref}>
      <div className="passos-pista" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div><img src={arquivo("/fotos/caminhao-mini.webp")} width={520} height={242} alt="" /></div>
      </div>
      <ol>
        {passos.map((p, i) => (
          <li key={p.nome}>
            <span className="passos-n letreiro" aria-hidden="true">{i + 1}</span>
            <div>
              <h3 className="letreiro text-[clamp(1.3rem,1.9vw,1.7rem)] leading-tight!">{p.nome}</h3>
              <p className="mt-2 text-lg leading-snug text-tinta-suave">{p.texto}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
