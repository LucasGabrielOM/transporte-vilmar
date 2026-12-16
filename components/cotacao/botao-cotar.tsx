"use client";

import type { ReactNode } from "react";
import type { Cotacao } from "@/lib/cotacao";
import { useCotacao } from "./cotacao-provider";

export function BotaoCotar({ children, className = "botao", inicial }: {
  children: ReactNode; className?: string; inicial?: Partial<Cotacao>;
}) {
  const { abrir } = useCotacao();
  return <button type="button" className={className} onClick={() => abrir(inicial)}>{children}</button>;
}
