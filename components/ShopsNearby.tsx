"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LocateFixed, MapPin, Navigation } from "lucide-react";
import { ShopsMap } from "@/components/maps/ShopsMap";
import { directionsUrl, formatDistance, positionOf } from "@/lib/geo";
import { shopHref, type Place } from "@/lib/places";
import { api } from "@/lib/proApi";
import { usePosition } from "@/lib/usePosition";

/**
 * Carte des boutiques (OpenStreetMap) + « Autour de moi » : avec la position du visiteur,
 * les boutiques sont triées par distance et l'itinéraire est proposé.
 */
export function ShopsNearby({ shops }: { shops: Place[] }) {
  const geo = usePosition();
  const [near, setNear] = useState<Place[] | null>(null);

  useEffect(() => {
    if (!geo.position) return;
    let live = true;
    api<Place[]>(`/shops?lat=${geo.position.lat}&lng=${geo.position.lng}`)
      .then((list) => live && setNear(list))
      .catch(() => live && setNear(null));
    return () => {
      live = false;
    };
  }, [geo.position]);

  const list = near ?? shops;
  const placed = useMemo(() => list.filter((s) => positionOf(s)), [list]);
  if (shops.length === 0) return null;

  return (
    <section aria-labelledby="carte-boutiques" className="mb-12 overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 id="carte-boutiques" className="font-display text-xl font-semibold">
            Les boutiques sur la carte
          </h2>
          <p className="text-sm text-muted">
            {placed.length
              ? `${placed.length} boutique${placed.length > 1 ? "s" : ""} placée${placed.length > 1 ? "s" : ""} sur la carte.`
              : "Aucune boutique n’a encore indiqué sa position."}
          </p>
        </div>
        <button type="button" onClick={geo.locate} disabled={geo.locating} className="btn btn-secondary">
          <LocateFixed size={16} /> {geo.locating ? "Localisation…" : geo.position ? "Actualiser ma position" : "Autour de moi"}
        </button>
      </div>
      {geo.error && <p className="border-b border-line bg-danger-soft px-5 py-2 text-sm text-danger">{geo.error}</p>}

      <div className="grid lg:grid-cols-[1fr_340px]">
        {placed.length > 0 ? (
          <ShopsMap boutiques={placed} me={geo.position} className="h-[360px] lg:h-[420px]" zoom={13} />
        ) : (
          <div className="grid h-[240px] place-items-center bg-surface-2 px-6 text-center text-sm text-muted">
            <span>
              <MapPin className="mx-auto mb-2" size={22} />
              Les vendeurs placent leur boutique depuis leur espace vendeur (« Position sur la carte »).
            </span>
          </div>
        )}
        <ul className="max-h-[420px] divide-y divide-line overflow-y-auto border-t border-line lg:border-t-0 lg:border-l">
          {list.slice(0, 8).map((s) => (
            <li key={s.id} className="flex items-center gap-3 px-5 py-3">
              <Link href={shopHref(s)} className="min-w-0 flex-1">
                <span className="block truncate font-semibold hover:text-brand">{s.name}</span>
                <span className="block text-xs text-muted">
                  {s.distance_km != null ? `à ${formatDistance(s.distance_km)}` : positionOf(s) ? "Sur la carte" : "Position non indiquée"}
                </span>
              </Link>
              {positionOf(s) && (
                <a href={directionsUrl(s)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost h-8 px-2.5 text-xs" aria-label={`Itinéraire vers ${s.name}`}>
                  <Navigation size={14} /> Itinéraire
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
