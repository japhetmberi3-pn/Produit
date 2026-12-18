"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeCheck, LocateFixed, Navigation, Scale } from "lucide-react";
import { addToCart } from "@/lib/shop";
import { formatPrice } from "@/lib/format";
import { directionsUrl, formatDistance, positionOf } from "@/lib/geo";
import { shopHref, type Place } from "@/lib/places";
import { api, errorMessage } from "@/lib/proApi";
import { usePosition } from "@/lib/usePosition";

export interface Offer {
  id: number;
  name: string;
  price: number;
  stock: number;
  shop_id: number;
  shop: (Place & { certified?: boolean }) | null;
  distance_km: number | null;
}

export interface OffersResponse {
  offers: Offer[];
  summary: { pharmacies: number; in_stock: number; min_price: number | null; max_price: number | null };
}

/** Écart entre l'offre la moins chère et la plus chère (pour « économisez X »). */
export function savings(summary: OffersResponse["summary"]): number {
  return summary.min_price != null && summary.max_price != null ? Math.max(0, summary.max_price - summary.min_price) : 0;
}

/**
 * Le même produit dans les autres boutiques ShopX (même nom, ou même code-barres) :
 * prix, stock, distance, itinéraire et ajout au panier. Masqué s'il n'est vendu qu'ici.
 */
export function ProductOffers({ productId }: { productId: number | string }) {
  const geo = usePosition();
  const [sort, setSort] = useState<"price" | "distance">("price");
  const [data, setData] = useState<OffersResponse | null>(null);
  const [message, setMessage] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => {
    let live = true;
    const near = sort === "distance" && geo.position ? `&lat=${geo.position.lat}&lng=${geo.position.lng}` : "";
    api<OffersResponse>(`/products/${productId}/offers?sort=${sort}${near}`)
      .then((d) => live && setData(d))
      .catch(() => live && setData(null));
    return () => {
      live = false;
    };
  }, [productId, sort, geo.position]);

  if (!data || data.summary.pharmacies < 2) return null;
  const gap = savings(data.summary);

  const add = async (o: Offer) => {
    try {
      await addToCart(o.id);
      setMessage({ id: o.id, text: "Ajouté au panier" });
    } catch (e) {
      setMessage({ id: o.id, text: errorMessage(e) });
    }
  };

  return (
    <section aria-labelledby="comparer" className="mt-14">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="comparer" className="flex items-center gap-2 font-display text-2xl font-semibold">
            <Scale size={22} className="text-brand" /> Comparer les boutiques ({data.summary.pharmacies})
          </h2>
          <p className="mt-1 text-sm text-muted">
            En stock dans {data.summary.in_stock} boutique{data.summary.in_stock > 1 ? "s" : ""}
            {data.summary.min_price != null && <> · dès {formatPrice(data.summary.min_price)}</>}
            {gap > 0 && <> · jusqu’à {formatPrice(gap)} d’écart</>}
          </p>
        </div>
        <div className="flex rounded-full border border-line bg-surface p-1 text-sm" role="group" aria-label="Trier les boutiques">
          <button type="button" onClick={() => setSort("price")} aria-pressed={sort === "price"} className={`h-9 rounded-full px-4 ${sort === "price" ? "bg-brand text-on-brand" : "text-muted hover:text-ink"}`}>
            Moins cher
          </button>
          <button
            type="button"
            aria-pressed={sort === "distance"}
            onClick={() => {
              setSort("distance");
              if (!geo.position) geo.locate();
            }}
            className={`flex h-9 items-center gap-1.5 rounded-full px-4 ${sort === "distance" ? "bg-brand text-on-brand" : "text-muted hover:text-ink"}`}
          >
            <LocateFixed size={14} /> {geo.locating ? "Localisation…" : "Plus proche"}
          </button>
        </div>
      </div>
      {geo.error && sort === "distance" && <p className="notice mb-3">{geo.error}</p>}

      <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
        {data.offers.map((o, i) => {
          const current = String(o.id) === String(productId);
          return (
            <li key={o.id} className={`flex flex-wrap items-center gap-4 px-5 py-4 ${current ? "bg-brand-soft" : ""}`}>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  {o.shop ? (
                    <Link href={shopHref(o.shop)} className="hover:text-brand">
                      {o.shop.name}
                    </Link>
                  ) : (
                    "Boutique"
                  )}
                  {o.shop?.certified && <BadgeCheck size={16} className="text-brand" aria-label="Boutique certifiée" />}
                  {current && <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-medium text-on-brand">Vous êtes ici</span>}
                  {i === 0 && sort === "price" && o.stock > 0 && !current && <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-on-accent">Meilleur prix</span>}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {o.distance_km != null && <>{formatDistance(o.distance_km)} · </>}
                  {o.stock > 0 ? `${o.stock} en stock` : "Rupture de stock"}
                  {o.shop && positionOf(o.shop) && (
                    <>
                      {" · "}
                      <a href={directionsUrl(o.shop)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-ink hover:text-brand">
                        <Navigation size={12} /> Itinéraire
                      </a>
                    </>
                  )}
                </p>
              </div>
              <p className="font-display text-lg font-semibold tabular-nums">{formatPrice(o.price)}</p>
              <div className="flex w-full flex-col items-end gap-1 sm:w-auto">
                {current ? (
                  <span className="text-xs text-muted">Ce produit</span>
                ) : (
                  <div className="flex gap-2">
                    <Link href={`/Produits/${o.id}`} className="btn btn-secondary h-9 px-3.5 text-[13px]">
                      Voir
                    </Link>
                    <button type="button" disabled={o.stock <= 0} onClick={() => add(o)} className="btn btn-primary h-9 px-3.5 text-[13px]">
                      Ajouter au panier
                    </button>
                  </div>
                )}
                {message?.id === o.id && <span className="text-xs text-muted">{message.text}</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
