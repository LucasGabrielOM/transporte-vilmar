import type { MetadataRoute } from "next";
import { site } from "@/data/empresa";

export const dynamic = "force-static";

/** Lista de páginas que o Google lê (enviar em Search Console → Sitemaps). */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${site}/`, lastModified: new Date(), changeFrequency: "monthly", priority: 1 }];
}
