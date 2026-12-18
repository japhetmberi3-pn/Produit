import type { Metadata } from "next";
import { clip, getPublic, SITE_URL } from "@/lib/seo";

type Props = { params: Promise<{ id: string }>; children: React.ReactNode };

/** Titre, description et aperçu de partage de chaque boutique. */
export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { id } = await params;
  const shop = /^\d+$/.test(id) ? await getPublic<{ id: number; name: string; description: string | null; products?: unknown[] }>(`/shops/${id}`) : null;
  if (!shop) return { title: "Boutique introuvable · ShopX", robots: { index: false } };
  const count = shop.products?.length ?? 0;
  const description = clip(`${shop.name} sur ShopX${count ? ` : ${count} produit${count > 1 ? "s" : ""} en ligne` : ""}. ${shop.description ?? ""}`);
  const url = `${SITE_URL}/Boutique/${shop.id}`;
  return {
    title: `${shop.name} · ShopX`,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title: shop.name, description, siteName: "ShopX", locale: "fr_FR" },
    twitter: { card: "summary", title: shop.name, description },
  };
}

export default function ShopLayout({ children }: Props) {
  return children;
}
