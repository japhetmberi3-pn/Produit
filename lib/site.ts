"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/proApi";

/** Image du carrousel de l'accueil (contenus publiés du site, GET /site). */
export type SiteSlide = { title: string; body: string | null; image_url: string; link: string | null };

/** Garde seulement les images exploitables ; réponse inattendue → aucune image (le site ne plante pas). */
export function normalizeSlides(d: unknown): SiteSlide[] {
  if (!d || typeof d !== "object" || Array.isArray(d)) return [];
  const slides = (d as { slides?: unknown }).slides;
  if (!Array.isArray(slides)) return [];
  return slides.filter((s): s is SiteSlide => !!s && typeof s === "object" && typeof s.image_url === "string" && s.image_url !== "" && typeof s.title === "string");
}

let cache: Promise<SiteSlide[]> | null = null;

/** Images de l'accueil, chargées une fois par visite ; null pendant le chargement. */
export function useSlides(): SiteSlide[] | null {
  const [slides, setSlides] = useState<SiteSlide[] | null>(null);
  useEffect(() => {
    let alive = true;
    cache ??= api<unknown>("/site").then(normalizeSlides).catch(() => []);
    cache.then((s) => alive && setSlides(s));
    return () => {
      alive = false;
    };
  }, []);
  return slides;
}
