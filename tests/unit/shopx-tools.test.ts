import { describe, expect, it } from "vitest";
import { formatPrice, monthFr, monthTrend, detail } from "@/lib/format";
import { directionsUrl, formatDistance, positionOf } from "@/lib/geo";
import { shopHref, slideLinkKind } from "@/lib/places";
import { normalizeSlides } from "@/lib/site";
import { clip, productSeo } from "@/lib/seo";
import { dedupeSuggestions, suggestionDetail, type Suggestion } from "@/components/SearchSuggestions";
import { savings } from "@/components/ProductOffers";
import { isTabActive } from "@/components/MobileTabBar";

// Montants : séparateur de milliers français (espace insécable selon la plateforme).
const plain = (s: string) => s.replace(/\s/g, " ");

describe("Images de l'accueil (carrousel)", () => {
  it("lien « Découvrir » : pages du site et https seulement", () => {
    for (const h of ["/Produits?search=casque", "/Boutique", "/", "https://shopx.cg/promo"]) expect(slideLinkKind(h)).not.toBeNull();
    expect(slideLinkKind("/Produits")).toBe("internal");
    expect(slideLinkKind("https://shopx.cg")).toBe("external");
    for (const h of ["//pirate.com", "/\\pirate.com", "javascript:alert(1)", "data:text/html,x", "http://x.cg", "https://", "/a b", "", null, undefined]) {
      expect(slideLinkKind(h as string | null | undefined), String(h)).toBeNull();
    }
  });

  it("garde seulement les images valides ; réponse inattendue → aucune image", () => {
    const slides = normalizeSlides({
      slides: [{ title: "Soldes", body: null, image_url: "https://api/storage/a.jpg", link: "/Produits" }, { title: "Sans photo", image_url: "" }, null, { image_url: "https://api/b.jpg" }],
    });
    expect(slides.map((s) => s.title)).toEqual(["Soldes"]);
    for (const d of [null, "erreur", [], {}, { slides: "x" }]) expect(normalizeSlides(d)).toEqual([]);
  });
});

describe("Recherche avec suggestions", () => {
  const s = (over: Partial<Suggestion>): Suggestion => ({ id: 1, name: "Casque JBL", price: 15000, stock: 3, shop: { name: "Tech Plus" }, ...over });

  it("une seule ligne par produit, même vendu dans plusieurs boutiques", () => {
    expect(dedupeSuggestions([s({ id: 1 }), s({ id: 2, name: " casque jbl " }), s({ id: 3, name: "Souris" })]).map((x) => x.id)).toEqual([1, 3]);
  });

  it("détail : nombre de boutiques et prix le plus bas, ou boutique et prix", () => {
    expect(plain(suggestionDetail(s({ comparison: { pharmacies: 3, in_stock: 2, min_price: 12000 } })))).toBe("3 boutiques · dès 12 000 FCFA");
    expect(suggestionDetail(s({ comparison: { pharmacies: 2, in_stock: 0, min_price: null } }))).toBe("2 boutiques · en rupture");
    expect(plain(suggestionDetail(s({})))).toBe("Tech Plus · 15 000 FCFA");
    expect(suggestionDetail(s({ stock: 0, shop: null }))).toBe("ShopX · en rupture");
  });
});

describe("Comparaison entre boutiques", () => {
  it("écart entre le prix le plus bas et le plus haut", () => {
    expect(savings({ pharmacies: 3, in_stock: 3, min_price: 12000, max_price: 15500 })).toBe(3500);
    expect(savings({ pharmacies: 2, in_stock: 0, min_price: null, max_price: null })).toBe(0);
  });
});

describe("Carte et itinéraire", () => {
  it("position d'une boutique (les coordonnées arrivent parfois en texte)", () => {
    expect(positionOf({ latitude: "-4.2634", longitude: "15.2429" })).toEqual({ lat: -4.2634, lng: 15.2429 });
    expect(positionOf({ latitude: null, longitude: 15 })).toBeNull();
  });

  it("lien d'itinéraire : coordonnées, sinon adresse écrite", () => {
    expect(directionsUrl({ name: "Tech Plus", description: null, latitude: -4.26, longitude: 15.24 })).toBe("https://www.google.com/maps/dir/?api=1&destination=-4.26%2C15.24");
    expect(directionsUrl({ name: "Tech Plus", description: "Adresse : Avenue de la Paix", latitude: null, longitude: null })).toContain(encodeURIComponent("Tech Plus, Avenue de la Paix, Congo"));
  });

  it("distances lisibles", () => {
    expect(formatDistance(0.43)).toBe("430 m");
    expect(plain(formatDistance(2.345) ?? "")).toBe("2,3 km");
    expect(formatDistance(null)).toBeNull();
    expect(shopHref({ id: 7 })).toBe("/Boutique/7");
    expect(detail("Adresse : 1 rue Malonga\nTéléphone : 06 000", "téléphone")).toBe("06 000");
  });
});

describe("Tableau de bord vendeur", () => {
  it("mois en français et évolution", () => {
    expect(["Jul", "Aug", "Dec"].map(monthFr)).toEqual(["juil.", "août", "déc."]);
    expect(monthTrend(245000, 180000)).toBe(36);
    expect(monthTrend(5000, 0)).toBeNull();
    expect(plain(formatPrice(1245000))).toBe("1 245 000 FCFA");
  });
});

describe("Barre d'onglets mobile", () => {
  it("onglet actif", () => {
    expect(isTabActive("/", "/")).toBe(true);
    expect(isTabActive("/", "/Produits")).toBe(false);
    expect(isTabActive("/Produits", "/Produits/12")).toBe(true);
    expect(isTabActive("/Boutique", "/BoutiqueX")).toBe(false);
    expect(isTabActive("/Compte", null)).toBe(false);
  });
});

describe("Référencement", () => {
  it("description courte sans couper un mot", () => {
    const text = clip("mot ".repeat(80));
    expect(text.length).toBeLessThanOrEqual(155);
    expect(text.endsWith("mot…")).toBe(true);
    expect(clip("Court.")).toBe("Court.");
  });

  it("fiche produit : prix, boutique, disponibilité", () => {
    const seo = productSeo({ id: 1, name: "Casque JBL", price: 15000, stock: 0, description: "Sans fil.", shop: { id: 2, name: "Tech Plus" } });
    expect(seo.title).toBe("Casque JBL");
    expect(seo.description).toBe("Casque JBL à 15 000 FCFA chez Tech Plus. En rupture. Sans fil. Commandez sur ShopX.");
  });
});
