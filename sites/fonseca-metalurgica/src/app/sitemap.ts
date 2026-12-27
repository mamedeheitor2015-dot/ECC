import type { MetadataRoute } from "next";
import { urlSite } from "@/dados/empresa";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/portoes-automaticos/", "/portas-de-enrolar/", "/estruturas-metalicas/"].map((r) => ({ url: `${urlSite}${r}` }));
}
