import type { MetadataRoute } from "next";
import { site } from "@/data/empresa";

export const dynamic = "force-static";

/** Libera o site para buscadores e para as IAs (ChatGPT, Claude, Perplexity, Gemini) lerem e recomendarem. */
export default function robots(): MetadataRoute.Robots {
  const ias = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended", "Bingbot"];
  return {
    rules: [{ userAgent: "*", allow: "/" }, ...ias.map((userAgent) => ({ userAgent, allow: "/" }))],
    sitemap: `${site}/sitemap.xml`,
    host: site,
  };
}
