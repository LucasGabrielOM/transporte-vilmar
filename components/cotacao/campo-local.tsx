"use client";

import { useId, useState } from "react";
import { buscarCep, carregarCidades, filtrarCidades } from "@/lib/cotacao";
import { cn } from "@/lib/utils";

/** Cidade com sugestões do IBGE ou CEP, que vira endereço sozinho. */
export function CampoLocal({ rotulo, valor, aoMudar, erro, id: idFixo }: {
  rotulo: string; valor: string; aoMudar: (v: string) => void; erro?: string; id?: string;
}) {
  const auto = useId();
  const id = idFixo ?? auto;
  const [opcoes, setOpcoes] = useState<string[]>([]);
  const [aviso, setAviso] = useState("");

  async function digitar(v: string) {
    aoMudar(v);
    setAviso("");
    if (/^\d{5}-?\d{3}$/.test(v.trim())) {
      setAviso("Buscando o endereço...");
      const achado = await buscarCep(v).catch(() => null);
      if (achado) aoMudar(achado);
      setAviso(achado ? "" : "Não achamos esse CEP. Pode escrever a cidade.");
      return;
    }
    setOpcoes(filtrarCidades(await carregarCidades(), v));
  }

  const apoio = erro || aviso;
  return (
    <div>
      <label className="rotulo" htmlFor={id}>{rotulo}</label>
      <input id={id} className="campo" value={valor} list={`${id}-l`} autoComplete="off"
        placeholder="Cidade ou CEP" onFocus={() => void carregarCidades()}
        onChange={(e) => void digitar(e.target.value)}
        aria-invalid={!!erro} aria-describedby={apoio ? `${id}-a` : undefined} />
      <datalist id={`${id}-l`}>{opcoes.map((o) => <option key={o} value={o} />)}</datalist>
      {apoio && (
        <p id={`${id}-a`} role="status"
          className={cn("mt-1 text-sm", erro ? "font-semibold text-refletivo" : "text-tinta-suave")}>{apoio}</p>
      )}
    </div>
  );
}
