import type { MetadataRoute } from "next";
import { getPublic, SITE_URL } from "@/lib/seo";

/** Pages publiques : accueil, catalogue, boutiques, chaque produit et chaque boutique visibles. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getPublic<{ products: { id: number; updated_at: string }[]; pharmacies: { id: number; updated_at: string }[] }>("/seo/sitemap");
  return [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/Produits`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/Boutique`, changeFrequency: "weekly", priority: 0.8 },
    ...(data?.pharmacies ?? []).map((s) => ({ url: `${SITE_URL}/Boutique/${s.id}`, lastModified: s.updated_at, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...(data?.products ?? []).map((p) => ({ url: `${SITE_URL}/Produits/${p.id}`, lastModified: p.updated_at, changeFrequency: "daily" as const, priority: 0.6 })),
  ];
}
