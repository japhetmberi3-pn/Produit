"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ShoppingBag, Store, UserRound } from "lucide-react";

const TABS = [
  { href: "/", label: "Accueil", icon: Home },
  { href: "/Produits", label: "Catalogue", icon: LayoutGrid },
  { href: "/Boutique", label: "Boutiques", icon: Store },
  { href: "/Panier", label: "Panier", icon: ShoppingBag },
  { href: "/Compte", label: "Compte", icon: UserRound },
] as const;

/** Onglet actif : l'accueil seulement sur « / », les autres aussi sur leurs sous-pages. */
export function isTabActive(href: string, pathname: string | null): boolean {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Barre d'onglets en bas de l'écran sur téléphone (masquée sur ordinateur et dans l'administration). */
export function MobileTabBar() {
  const pathname = usePathname();
  if (pathname?.startsWith("/Admin")) return null;
  return (
    <>
      <div className="h-16 md:hidden" aria-hidden="true" />
      <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden print:hidden">
        <ul className="grid grid-cols-5">
          {TABS.map(({ href, label, icon: Icon }) => {
            const active = isTabActive(href, pathname);
            return (
              <li key={href}>
                <Link href={href} aria-current={active ? "page" : undefined} className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium ${active ? "text-brand" : "text-muted"}`}>
                  <Icon size={21} strokeWidth={active ? 2.2 : 1.8} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
