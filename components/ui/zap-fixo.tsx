"use client";

import { useEffect, useRef } from "react";
import { IconeWhatsApp } from "@/components/icone-whatsapp";

/** Botão flutuante do WhatsApp no celular. Aparece assim que a página rola, para não cobrir as logos da primeira tela. */
export function ZapFixo({ href }: { href: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const ver = () => ref.current?.toggleAttribute("data-visivel", scrollY > 80);
    ver();
    addEventListener("scroll", ver, { passive: true });
    return () => removeEventListener("scroll", ver);
  }, []);
  return (
    <a ref={ref} className="zap-fixo lg:hidden!" href={href} target="_blank" rel="noopener noreferrer" aria-label="Chamar no WhatsApp">
      <IconeWhatsApp size={34} />
    </a>
  );
}
