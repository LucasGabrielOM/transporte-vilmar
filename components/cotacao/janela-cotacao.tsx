"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { IconeWhatsApp } from "@/components/icone-whatsapp";
import { linkWhatsApp, montarMensagem, quando, servicos, tiposCarga, type Cotacao } from "@/lib/cotacao";
import { cn } from "@/lib/utils";
import { CampoLocal } from "./campo-local";
import { useCotacao } from "./cotacao-provider";
import { EnviarFotos, EscolherFotos } from "./fotos";

const ETAPAS = ["Rota", "Carga", "Enviar"];
const TITULOS = ["De onde, para onde e quando", "O que vamos levar", "Confira e envie"];
type Erros = Partial<Record<keyof Cotacao, string>>;

function conferir(etapa: number, d: Cotacao): Erros {
  const e: Erros = {};
  if (etapa === 0) {
    if (!d.origem.trim()) e.origem = "Diga de onde a carga sai.";
    if (!d.destino.trim()) e.destino = "Diga para onde a carga vai.";
  }
  if (etapa === 1 && !d.tipo && !d.descricao.trim()) e.descricao = "Escolha um tipo ou descreva a carga.";
  if (etapa === 2 && !d.nome.trim()) e.nome = "Diga seu nome para a gente responder.";
  return e;
}

function hoje() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function JanelaCotacao({ fotos, setFotos, fechar }: {
  fotos: File[]; setFotos: (f: File[]) => void; fechar: () => void;
}) {
  const { dados, mudar } = useCotacao();
  const [etapa, setEtapa] = useState(0);
  const [erros, setErros] = useState<Erros>({});
  const [enviado, setEnviado] = useState(false);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    tituloRef.current?.focus();
    formRef.current?.scrollTo(0, 0);
  }, [etapa, enviado]);

  const link = linkWhatsApp(montarMensagem(dados, fotos.length));
  const muda = (p: Partial<Cotacao>) => {
    mudar(p);
    setErros({});
  };

  function avancar() {
    const e = conferir(etapa, dados);
    setErros(e);
    const primeiro = Object.keys(e)[0];
    if (primeiro) return document.getElementById(`c-${primeiro}`)?.focus();
    if (etapa < 2) return setEtapa(etapa + 1);
    window.open(link, "_blank", "noopener");
    setEnviado(true);
  }

  return (
    <form ref={formRef} noValidate className="flex h-full flex-col overflow-y-auto overscroll-contain"
      onSubmit={(e) => { e.preventDefault(); avancar(); }}>
      <header className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-white px-5 pb-3 pt-4 sm:px-8">
        {enviado ? <span /> : (
          <ol className="flex flex-1 gap-2" aria-label="Etapas da cotação">
            {ETAPAS.map((n, i) => (
              <li key={n} aria-current={i === etapa ? "step" : undefined} className={cn("max-w-32 flex-1 border-t-4 pt-1 text-sm",
                i <= etapa ? "border-cabine font-bold" : "border-aluminio text-tinta-suave")}>{n}</li>
            ))}
          </ol>
        )}
        <button type="button" onClick={fechar} aria-label="Fechar a cotação"
          className="grid size-11 place-items-center rounded-md hover:bg-nevoa"><X /></button>
      </header>

      <div className="flex-1 px-5 pb-8 pt-3 sm:px-8">
        <h2 id="titulo-cotacao" ref={tituloRef} tabIndex={-1}
          className="letreiro text-[1.6rem] leading-tight! outline-none">
          {enviado ? "Falta só enviar no WhatsApp" : TITULOS[etapa]}
        </h2>

        {enviado && (
          <div className="mt-4 grid gap-5">
            <p className="text-lg text-tinta-suave">A conversa abre com o pedido já escrito. Aperte enviar lá para a gente receber.</p>
            {fotos.length > 0 && <EnviarFotos fotos={fotos} />}
            <a className="botao botao-claro" href={link} target="_blank" rel="noopener noreferrer">Abrir o WhatsApp de novo</a>
            <button type="button" className="min-h-11 font-bold text-cabine underline underline-offset-4"
              onClick={() => setEnviado(false)}>Corrigir o pedido</button>
          </div>
        )}

        {!enviado && etapa === 0 && (
          <div className="mt-6 grid gap-5">
            <CampoLocal id="c-origem" rotulo="De onde sai" valor={dados.origem} erro={erros.origem} aoMudar={(origem) => muda({ origem })} />
            <CampoLocal id="c-destino" rotulo="Para onde vai" valor={dados.destino} erro={erros.destino} aoMudar={(destino) => muda({ destino })} />
            <Campo id="c-data" rotulo="Data da coleta" opcional>
              <input id="c-data" type="date" min={hoje()} className="campo" value={dados.data} onChange={(e) => muda({ data: e.target.value })} />
            </Campo>
            {dados.data && <Marcar nome="A data pode mudar" ligado={dados.flexivel} aoMudar={(flexivel) => muda({ flexivel })} />}
          </div>
        )}

        {!enviado && etapa === 1 && (
          <div className="mt-6 grid gap-6">
            <fieldset>
              <legend className="rotulo">Tipo de carga</legend>
              <div className="flex flex-wrap gap-2">
                {tiposCarga.map((t) => (
                  <label key={t} className="relative flex min-h-11 cursor-pointer items-center rounded-md border-[1.5px] border-[#8796a4] px-4 font-semibold focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-cabine has-checked:border-cabine has-checked:bg-cabine has-checked:text-white">
                    <input type="radio" name="tipo" className="sr-only" checked={dados.tipo === t} onChange={() => muda({ tipo: t })} />{t}
                  </label>
                ))}
              </div>
            </fieldset>
            <Campo id="c-descricao" rotulo="Descreva a carga" erro={erros.descricao}>
              <textarea id="c-descricao" rows={3} className="campo" aria-invalid={!!erros.descricao} value={dados.descricao}
                placeholder="Ex.: 12 caixas de cosméticos e 2 esteiras" onChange={(e) => muda({ descricao: e.target.value })} />
            </Campo>
            <div className="grid gap-5 sm:grid-cols-2">
              <Campo id="c-peso" rotulo="Peso aproximado em kg" opcional>
                <input id="c-peso" inputMode="decimal" className="campo" value={dados.peso}
                  onChange={(e) => muda({ peso: e.target.value.replace(/[^\d.,]/g, "") })} />
              </Campo>
              <Campo id="c-volumes" rotulo="Quantos volumes" opcional>
                <input id="c-volumes" inputMode="numeric" className="campo" value={dados.volumes}
                  onChange={(e) => muda({ volumes: e.target.value.replace(/\D/g, "") })} />
              </Campo>
            </div>
            <Campo id="c-medidas" rotulo="Medidas do maior item" opcional>
              <input id="c-medidas" className="campo" placeholder="Ex.: 2 m x 1 m x 1,5 m" value={dados.medidas}
                onChange={(e) => muda({ medidas: e.target.value })} />
            </Campo>
            <EscolherFotos fotos={fotos} aoMudar={setFotos} />
            <fieldset className="grid gap-1">
              <legend className="rotulo">Marque o que precisar</legend>
              <Marcar nome="Quero frete exclusivo" ligado={dados.exclusivo} aoMudar={(exclusivo) => muda({ exclusivo })} />
              <Marcar nome="Preciso da plataforma hidráulica" ligado={dados.plataforma} aoMudar={(plataforma) => muda({ plataforma })} />
              <Marcar nome="Preciso de ajuda para carregar" ligado={dados.ajudante} aoMudar={(ajudante) => muda({ ajudante })} />
              <Marcar nome="Tem escada ou elevador no local" ligado={dados.escada} aoMudar={(escada) => muda({ escada })} />
            </fieldset>
          </div>
        )}

        {!enviado && etapa === 2 && (
          <div className="mt-6 grid gap-5">
            <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 rounded-lg bg-nevoa p-5">
              <Linha nome="De" valor={dados.origem} />
              <Linha nome="Para" valor={dados.destino} />
              <Linha nome="Coleta" valor={quando(dados)} />
              <Linha nome="Carga" valor={[dados.tipo, dados.descricao].filter(Boolean).join(": ")} />
              <Linha nome="Peso" valor={dados.peso && `${dados.peso} kg`} />
              <Linha nome="Volumes" valor={dados.volumes} />
              <Linha nome="Medidas" valor={dados.medidas} />
              <Linha nome="Extras" valor={servicos(dados).join(", ")} />
              <Linha nome="Fotos" valor={fotos.length ? String(fotos.length) : ""} />
            </dl>
            <Campo id="c-nome" rotulo="Seu nome" erro={erros.nome}>
              <input id="c-nome" autoComplete="name" className="campo" aria-invalid={!!erros.nome} value={dados.nome}
                onChange={(e) => muda({ nome: e.target.value })} />
            </Campo>
            <Campo id="c-empresa" rotulo="Empresa" opcional>
              <input id="c-empresa" autoComplete="organization" className="campo" value={dados.empresa}
                onChange={(e) => muda({ empresa: e.target.value })} />
            </Campo>
            <p className="text-tinta-suave">A resposta chega no mesmo WhatsApp que você usar para enviar. Respondemos o mais rápido possível.</p>
          </div>
        )}
      </div>

      {!enviado && (
        <footer className="sticky bottom-0 flex gap-3 border-t border-aluminio bg-white px-5 py-4 sm:px-8">
          {etapa > 0 && <button type="button" className="botao botao-claro" onClick={() => setEtapa(etapa - 1)}>Voltar</button>}
          <button className="botao flex-1">
            {etapa < 2 ? "Continuar" : <><IconeWhatsApp /> Enviar pelo WhatsApp</>}
          </button>
        </footer>
      )}
    </form>
  );
}

function Campo({ id, rotulo, opcional, erro, children }: {
  id: string; rotulo: string; opcional?: boolean; erro?: string; children: ReactNode;
}) {
  return (
    <div>
      <label className="rotulo" htmlFor={id}>{rotulo}{opcional && <span className="font-normal text-tinta-suave"> (se quiser)</span>}</label>
      {children}
      {erro && <p role="alert" className="mt-1 text-sm font-semibold text-refletivo">{erro}</p>}
    </div>
  );
}

function Marcar({ nome, ligado, aoMudar }: { nome: string; ligado: boolean; aoMudar: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" className="size-5 accent-cabine" checked={ligado} onChange={(e) => aoMudar(e.target.checked)} />{nome}
    </label>
  );
}

function Linha({ nome, valor }: { nome: string; valor: string }) {
  if (!valor) return null;
  return <><dt className="text-tinta-suave">{nome}</dt><dd className="font-semibold [overflow-wrap:anywhere]">{valor}</dd></>;
}
