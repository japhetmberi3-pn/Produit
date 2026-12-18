"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { slideLinkKind } from "@/lib/places";
import { useSlides, type SiteSlide } from "@/lib/site";

/**
 * Boîte d'images de l'accueil (promotions, nouveautés, boutiques à la une…).
 * Sans image publiée, on affiche la vitrine habituelle (`fallback`).
 */
export function HeroSlides({ fallback }: { fallback: React.ReactNode }) {
  const slides = useSlides();
  if (slides === null) return <div className="aspect-[4/3] animate-pulse rounded-xl bg-surface-2" aria-hidden="true" />;
  if (slides.length === 0) return <>{fallback}</>;
  return <Slides slides={slides} />;
}

function Slides({ slides }: { slides: SiteSlide[] }) {
  const plugins = useMemo(() => {
    const calm = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return calm ? [] : [Autoplay({ delay: 6000, stopOnInteraction: false, stopOnMouseEnter: true })];
  }, []);
  const [ref, api] = useEmblaCarousel({ loop: slides.length > 1 }, plugins);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    const sync = () => setCurrent(api.selectedScrollSnap());
    api.on("select", sync);
    return () => {
      api.off("select", sync);
    };
  }, [api]);

  return (
    <div className="group relative overflow-hidden rounded-xl border border-line bg-surface-2" role="region" aria-roledescription="carousel" aria-label="À la une">
      <div ref={ref} className="overflow-hidden">
        <div className="flex">
          {slides.map((s, i) => (
            <div key={`${s.image_url}-${i}`} className="relative aspect-[4/3] min-w-0 shrink-0 grow-0 basis-full" role="group" aria-roledescription="slide" aria-label={`${i + 1} sur ${slides.length}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- image publiée par l'administration, taille libre */}
              <img src={s.image_url} alt="" className="absolute inset-0 size-full object-cover" loading={i === 0 ? "eager" : "lazy"} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 pb-12 text-white">
                <p className="font-display text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">{s.title}</p>
                {s.body && <p className="mt-1.5 line-clamp-2 text-sm text-white/85">{s.body}</p>}
                <SlideLink href={s.link} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <div className="absolute top-4 right-4 flex gap-2">
            <button type="button" onClick={() => api?.scrollPrev()} className="grid size-9 place-items-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/30" aria-label="Image précédente">
              <ArrowLeft size={16} />
            </button>
            <button type="button" onClick={() => api?.scrollNext()} className="grid size-9 place-items-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/30" aria-label="Image suivante">
              <ArrowRight size={16} />
            </button>
          </div>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => api?.scrollTo(i)}
                aria-label={`Afficher l’image ${i + 1}`}
                aria-current={i === current}
                className={`h-1.5 rounded-full transition-all ${i === current ? "w-6 bg-accent" : "w-1.5 bg-white/50 hover:bg-white/80"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function SlideLink({ href }: { href: string | null }) {
  const kind = slideLinkKind(href);
  const cls = "mt-3 inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-[13px] font-semibold text-on-accent hover:bg-accent-hover";
  if (kind === "internal") {
    return (
      <Link href={href!} className={cls}>
        Découvrir <ArrowRight size={14} />
      </Link>
    );
  }
  if (kind === "external") {
    return (
      <a href={href!} target="_blank" rel="noopener noreferrer" className={cls}>
        Découvrir <ArrowRight size={14} />
      </a>
    );
  }
  return null;
}
