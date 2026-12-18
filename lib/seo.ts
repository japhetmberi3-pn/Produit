/* Référencement (côté serveur) : adresse du site, lecture de l'API, textes courts. */

import { API_URL } from "@/lib/config";

/** Adresse publique du site (à régler en production avec NEXT_PUBLIC_SITE_URL). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

/** GET public vers l'API, mis en cache 5 min ; null si l'API ne répond pas (la page s'affiche quand même). */
export async function getPublic<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { headers: { Accept: "application/json" }, next: { revalidate: 300 }, signal: AbortSignal.timeout(4000) });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

/** Texte court pour <meta name="description"> (≈ 155 caractères, sans couper un mot). */
export function clip(text: string, max = 155): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.lastIndexOf(" ", max - 1);
  return t.slice(0, cut > 0 ? cut : max - 1).replace(/[,;:.\s]+$/, "") + "…";
}

const fcfa = (v: number | string) => `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Number(v)).replace(/ | /g, " ")} FCFA`;

export interface SeoProduct {
  id: number;
  name: string;
  description?: string | null;
  price: number | string;
  stock: number;
  image_url?: string | null;
  shop?: { id: number; name: string } | null;
}

/** Titre et description d'une fiche produit pour Google et les aperçus de partage. */
export function productSeo(p: SeoProduct): { title: string; description: string } {
  const where = p.shop?.name ? ` chez ${p.shop.name}` : "";
  const availability = p.stock > 0 ? "En stock" : "En rupture";
  return {
    title: p.name,
    description: clip([`${p.name} à ${fcfa(p.price)}${where}. ${availability}.`, p.description ?? "", "Commandez sur ShopX."].filter(Boolean).join(" ")),
  };
}
