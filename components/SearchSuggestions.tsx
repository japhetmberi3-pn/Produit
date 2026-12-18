"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";
import { api } from "@/lib/proApi";

export interface Suggestion {
  id: number;
  name: string;
  price: number;
  stock: number;
  shop?: { name: string } | null;
  comparison?: { pharmacies: number; in_stock: number; min_price: number | null };
}

/** Une ligne par produit (même nom vendu par plusieurs boutiques → une seule suggestion). */
export function dedupeSuggestions(items: Suggestion[]): Suggestion[] {
  const seen = new Set<string>();
  return items.filter((s) => {
    const key = s.name.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Détail affiché sous le nom : nombre de boutiques et prix le plus bas, ou la boutique et son prix. */
export function suggestionDetail(s: Suggestion): string {
  if (s.comparison && s.comparison.pharmacies > 1) {
    return `${s.comparison.pharmacies} boutiques${s.comparison.in_stock > 0 && s.comparison.min_price != null ? ` · dès ${formatPrice(s.comparison.min_price)}` : " · en rupture"}`;
  }
  return `${s.shop?.name ?? "ShopX"} · ${s.stock > 0 ? formatPrice(s.price) : "en rupture"}`;
}

/** Suggestions sous la barre de recherche (dès 2 lettres, après une courte pause de frappe). */
export function SearchSuggestions({ query, open, onPick }: { query: string; open: boolean; onPick: () => void }) {
  const term = query.trim();
  const [found, setFound] = useState<{ q: string; items: Suggestion[] } | null>(null);

  useEffect(() => {
    if (term.length < 2) return;
    let live = true;
    const t = setTimeout(() => {
      api<{ data: Suggestion[] }>(`/products/browse?q=${encodeURIComponent(term)}&per_page=8`)
        .then((r) => live && setFound({ q: term, items: dedupeSuggestions(r.data ?? []).slice(0, 6) }))
        .catch(() => live && setFound({ q: term, items: [] }));
    }, 250);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [term]);

  if (!open || term.length < 2 || !found || found.q !== term || found.items.length === 0) return null;

  return (
    <ul role="listbox" aria-label="Suggestions" className="absolute inset-x-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-md border border-line bg-surface py-1 shadow-[0_16px_40px_rgba(0,0,0,0.12)]">
      {found.items.map((s) => (
        <li key={s.id} role="option" aria-selected={false}>
          <Link href={`/Produits/${s.id}`} onMouseDown={(e) => e.preventDefault()} onClick={onPick} className="flex items-baseline justify-between gap-3 px-4 py-2.5 hover:bg-surface-2">
            <span className="truncate text-sm font-medium text-ink">{s.name}</span>
            <span className="shrink-0 text-xs text-muted">{suggestionDetail(s)}</span>
          </Link>
        </li>
      ))}
      <li>
        <Link href={`/Produits?search=${encodeURIComponent(term)}`} onMouseDown={(e) => e.preventDefault()} onClick={onPick} className="block border-t border-line px-4 py-2.5 text-sm font-semibold text-brand hover:bg-surface-2">
          Voir tous les résultats pour « {term} »
        </Link>
      </li>
    </ul>
  );
}
