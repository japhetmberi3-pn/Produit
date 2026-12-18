"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calculator, LayoutGrid, Landmark, MapPin, Store } from "lucide-react";
import Navbar from "@/app/components/Navbar";

/** Onglets de l'espace vendeur, partagés par toutes ses pages. */
export const SELLER_TABS = [
  { href: "/Vendeur", label: "Tableau de bord", icon: LayoutGrid },
  { href: "/Vendeur/Caisse", label: "Caisse", icon: Calculator },
  { href: "/Vendeur/Comptabilite", label: "Comptabilité", icon: Landmark },
  { href: "/MaBoutique", label: "Ma boutique", icon: Store },
  { href: "/Vendeur/Position", label: "Position sur la carte", icon: MapPin },
] as const;

export function SellerTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Espace vendeur" className="-mx-4 mb-8 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-1 rounded-full border border-line bg-surface p-1">
        {SELLER_TABS.map(({ href, label, icon: Icon }) => {
          const active = href === "/Vendeur" ? pathname === "/Vendeur" : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors ${
                  active ? "bg-brand text-on-brand" : "text-muted hover:bg-surface-2 hover:text-ink"
                }`}
              >
                <Icon size={16} strokeWidth={1.9} /> {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Mise en page des pages vendeur : barre du haut ShopX, onglets, contenu. */
export function SellerShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-page text-ink">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold tracking-wider text-muted uppercase">ShopX • Espace vendeur</p>
        <div className="mt-4">
          <SellerTabs />
        </div>
        {children}
      </div>
    </main>
  );
}
