"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cotacaoVazia, type Cotacao } from "@/lib/cotacao";
import { JanelaCotacao } from "./janela-cotacao";

type Contexto = {
  dados: Cotacao;
  mudar: (parte: Partial<Cotacao>) => void;
  abrir: (parte?: Partial<Cotacao>) => void;
};
const Ctx = createContext<Contexto | null>(null);

export function useCotacao() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCotacao precisa do CotacaoProvider");
  return c;
}

export function CotacaoProvider({ children }: { children: ReactNode }) {
  const [dados, setDados] = useState(cotacaoVazia);
  const [fotos, setFotos] = useState<File[]>([]);
  const [aberta, setAberta] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);

  const mudar = useCallback((p: Partial<Cotacao>) => setDados((d) => ({ ...d, ...p })), []);
  const abrir = useCallback((p?: Partial<Cotacao>) => {
    if (p) mudar(p);
    setAberta(true);
  }, [mudar]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberta && !d.open) d.showModal();
    if (!aberta && d.open) d.close();
    document.documentElement.style.overflow = aberta ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [aberta]);

  const valor = useMemo(() => ({ dados, mudar, abrir }), [dados, mudar, abrir]);
  return (
    <Ctx.Provider value={valor}>
      {children}
      <dialog ref={ref} className="janela" aria-labelledby="titulo-cotacao" onClose={() => setAberta(false)}>
        {aberta && <JanelaCotacao fotos={fotos} setFotos={setFotos} fechar={() => setAberta(false)} />}
      </dialog>
    </Ctx.Provider>
  );
}
