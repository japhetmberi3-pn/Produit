import type { Metadata } from "next";
import { getPublic, productSeo, SITE_URL, type SeoProduct } from "@/lib/seo";

type Props = { params: Promise<{ id: string }>; children: React.ReactNode };

/** Titre, description et aperçu de partage (WhatsApp, Facebook…) de chaque fiche produit. */
export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { id } = await params;
  const product = /^\d+$/.test(id) ? await getPublic<SeoProduct>(`/products/${id}`) : null;
  if (!product) return { title: "Produit introuvable · ShopX", robots: { index: false } };
  const { title, description } = productSeo(product);
  const url = `${SITE_URL}/Produits/${product.id}`;
  return {
    title: `${title} · ShopX`,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title, description, siteName: "ShopX", locale: "fr_FR", ...(product.image_url ? { images: [{ url: product.image_url, alt: product.name }] } : {}) },
    twitter: { card: product.image_url ? "summary_large_image" : "summary", title, description },
  };
}

export default function ProductLayout({ children }: Props) {
  return children;
}
