import type { MetadataRoute } from "next";
import { urlSite } from "@/dados/empresa";
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/" }, sitemap: `${urlSite}/sitemap.xml` }; }
