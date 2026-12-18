import type { Metadata } from "next";
import Link from "next/link";
import { LayoutGrid, LifeBuoy, Store } from "lucide-react";
import Navbar from "@/app/components/Navbar";

export const metadata: Metadata = { title: "Page introuvable · ShopX", robots: { index: false } };

/** Page 404 en français, aux couleurs de ShopX. */
export default function NotFound() {
  const links = [
    { href: "/Produits", label: "Le catalogue", icon: LayoutGrid },
    { href: "/Boutique", label: "Les boutiques", icon: Store },
    { href: "/Messageries", label: "Écrire à un vendeur", icon: LifeBuoy },
  ];
  return (
    <main className="min-h-screen bg-page text-ink">
      <Navbar />
      <section className="mx-auto max-w-2xl px-6 py-20 text-center">
        <p className="font-display text-7xl font-semibold text-line">404</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">Cette page est introuvable</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">Le lien est peut-être incomplet, ou le produit n’est plus en vente. Utilisez la recherche en haut de la page ou repartez d’ici :</p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-3">
          {links.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4 text-left font-semibold hover:border-ink/30">
                <span className="grid size-9 place-items-center rounded-lg bg-brand-soft text-brand">
                  <Icon size={18} />
                </span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/" className="mt-8 inline-block text-sm text-muted hover:text-ink">
          ← Retour à l’accueil
        </Link>
      </section>
    </main>
  );
}
