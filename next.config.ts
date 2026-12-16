import type { NextConfig } from "next";

// Site 100% estático: `npm run build` gera a pasta out/, que roda em qualquer hospedagem.
const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE || undefined,
  devIndicators: false, // tira a bolinha "N" que cobria botões no teste
  images: { unoptimized: true },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
