import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/** Espaces privés (compte, panier, vendeur, administration) exclus des moteurs de recherche. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/Admin", "/Compte", "/Panier", "/Commandes", "/Messageries", "/Notifications", "/Favoris", "/Vendeur", "/MaBoutique", "/auth", "/Connexion"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
