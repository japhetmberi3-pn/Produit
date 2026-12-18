/** Boutique telle que la renvoie l'API (GET /shops, /shops/{id}, /shop), avec sa position éventuelle. */
export interface Place {
  id: number;
  user_id?: number;
  name: string;
  description: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  /** Distance en km (si la position du visiteur est envoyée). */
  distance_km?: number | null;
  certified_at?: string | null;
  products_count?: number;
}

/** Adresse de la page publique d'une boutique ShopX. */
export const shopHref = (p: { id: number | string }) => `/Boutique/${p.id}`;

/**
 * Lien du bouton d'une image de l'accueil : page du site ou adresse https (nouvel onglet).
 * Tout le reste (« //site », « javascript: », http…) est ignoré.
 */
export function slideLinkKind(href: string | null | undefined): "internal" | "external" | null {
  const h = (href ?? "").trim();
  if (!h || /\s/.test(h)) return null;
  if (h.startsWith("/")) return h.startsWith("//") || h.startsWith("/\\") ? null : "internal";
  return /^https:\/\/[^/\\]+/i.test(h) ? "external" : null;
}
