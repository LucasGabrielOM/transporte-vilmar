import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { CotacaoProvider } from "@/components/cotacao/cotacao-provider";
import { site } from "@/data/empresa";
import "./globals.css";

// Uma família só, com eixo de largura: expandida nos títulos (a mesma letra da logo) e normal no texto.
const fonte = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--fonte" });

const descricao =
  "Transportadora em São José, SC, com 32 anos de estrada. Frete exclusivo, carga de empresa, equipamento pesado e mudança em caminhão baú com plataforma hidráulica, para Florianópolis e todo o Brasil. Preço pelo WhatsApp.";

export const metadata: Metadata = {
  title: "Transporte Vilmar | Frete e mudança em São José, SC, para todo o Brasil",
  description: descricao,
  metadataBase: new URL(site),
  alternates: { canonical: "/" },
  applicationName: "Transporte Vilmar",
  keywords: [
    "frete São José SC", "frete Florianópolis", "transportadora Grande Florianópolis", "caminhão baú",
    "plataforma hidráulica", "frete exclusivo", "mudança interestadual", "frete de equipamento de academia",
    "transporte de máquinas", "frete para todo o Brasil", "Transporte Vilmar",
  ],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  openGraph: {
    title: "Transporte Vilmar",
    description: "Frete e mudança de São José, SC, para todo o Brasil. Cote pelo WhatsApp.",
    siteName: "Transporte Vilmar",
    locale: "pt_BR",
    type: "website",
    url: "/",
    images: [{ url: "/capa.jpg", width: 1200, height: 630, alt: "Caminhão baú da Transporte Vilmar" }],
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
