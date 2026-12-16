import type { CSSProperties } from "react";
import { capitais, quadro } from "@/data/mapa";
import { arquivo } from "@/lib/arquivo";

const ROTULO = {
  d: { dx: 11, dy: 7, textAnchor: "start" },
  e: { dx: -11, dy: 7, textAnchor: "end" },
  c: { dx: 0, dy: -13, textAnchor: "middle" },
} as const;

/** Mapa do Brasil com as rotas saindo de São José até as capitais. */
export function MapaRotas() {
  const { largura, altura, mapa, origem } = quadro;
  return (
    <svg className="rotas" data-entra="mapa" data-linha=".62" viewBox={`0 0 ${largura} ${altura}`} role="img"
      aria-label="Mapa do Brasil com rotas saindo de São José, em Santa Catarina, para as capitais de todos os estados">
      <image href={arquivo("/mapa-brasil.svg")} width={mapa} height={altura} />
      {capitais.map((c) => (
        <g key={c.nome} style={{ "--o": c.ordem } as CSSProperties}>
          <path d={c.rota} pathLength={1} />
          <circle cx={c.x} cy={c.y} r={4.5} />
          {c.rotulo && <text x={c.x} y={c.y} {...ROTULO[c.rotulo as keyof typeof ROTULO]}>{c.nome}</text>}
        </g>
      ))}
      <circle className="rotas-origem" cx={origem.x} cy={origem.y} r={9} />
      <text className="rotas-casa" x={origem.x + 17} y={origem.y + 8}>São José</text>
    </svg>
  );
}
