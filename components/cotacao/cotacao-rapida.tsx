"use client";

import { useState } from "react";
import { tiposCarga } from "@/lib/cotacao";
import { CampoLocal } from "./campo-local";
import { useCotacao } from "./cotacao-provider";

/** Começo da cotação, já na primeira tela. O resto abre na janela. */
export function CotacaoRapida() {
  const { dados, mudar, abrir } = useCotacao();
  const [erros, setErros] = useState<{ origem?: string; destino?: string }>({});

  return (
    <form noValidate className="grid gap-3 rounded-lg bg-white p-4 text-tinta shadow-[0_24px_60px_-20px_rgb(4_14_30/.7)] sm:grid-cols-2 sm:p-5 lg:max-w-[420px] lg:grid-cols-1"
      onSubmit={(e) => {
        e.preventDefault();
        const er = {
          origem: dados.origem.trim() ? undefined : "Diga de onde a carga sai.",
          destino: dados.destino.trim() ? undefined : "Diga para onde a carga vai.",
        };
        setErros(er);
        if (er.origem) return document.getElementById("rapida-origem")?.focus();
        if (er.destino) return document.getElementById("rapida-destino")?.focus();
        abrir();
      }}>
      <CampoLocal id="rapida-origem" rotulo="De onde sai" valor={dados.origem} erro={erros.origem}
        aoMudar={(origem) => { mudar({ origem }); setErros((x) => ({ ...x, origem: undefined })); }} />
      <CampoLocal id="rapida-destino" rotulo="Para onde vai" valor={dados.destino} erro={erros.destino}
        aoMudar={(destino) => { mudar({ destino }); setErros((x) => ({ ...x, destino: undefined })); }} />
      <div className="max-lg:hidden">
        <label className="rotulo" htmlFor="rapida-tipo">O que vai transportar</label>
        <select id="rapida-tipo" className="campo" value={dados.tipo} onChange={(e) => mudar({ tipo: e.target.value })}>
          <option value="">Escolha</option>
          {tiposCarga.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <button className="botao sm:col-span-full">Cotar frete</button>
    </form>
  );
}
