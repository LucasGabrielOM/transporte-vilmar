import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { CotacaoProvider } from "@/components/cotacao/cotacao-provider";
import "./globals.css";

// Uma família só, com eixo de largura: expandida nos títulos (a mesma letra da logo) e normal no texto.
const fonte = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--fonte" });

// endereço público, usado no cartão que aparece quando alguém manda o link
const site = process.env.NEXT_PUBLIC_SITE ?? "http://localhost:3210";

export const metadata: Metadata = {
  title: "Transporte Vilmar | Frete de São José, SC para todo o Brasil",
  description:
    "Frete com caminhão baú e plataforma hidráulica, saindo de São José, SC para todo o Brasil. Faça a cotação e receba o preço pelo WhatsApp.",
  metadataBase: new URL(site),
  openGraph: {
    title: "Transporte Vilmar",
    description: "Frete de São José, SC para todo o Brasil. Cote pelo WhatsApp.",
    locale: "pt_BR",
    type: "website",
    url: site,
    images: [{ url: `${site}/capa.jpg`, width: 1200, height: 630, alt: "Caminhão baú da Transporte Vilmar" }],
  },
};
export const viewport: Viewport = { themeColor: "#0b2444" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={fonte.variable} data-scroll-behavior="smooth">
      <body><CotacaoProvider>{children}</CotacaoProvider></body>
    </html>
  );
}
