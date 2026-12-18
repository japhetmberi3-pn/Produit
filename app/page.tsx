"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { openAuthModal } from "@/app/components/auth/AuthModal";
import Footer from "@/app/components/Footer";
import { ArrowRightIcon } from "@/app/components/icons";
import Navbar from "@/app/components/Navbar";
import { HeroSlides } from "@/components/HeroSlides";
import ProductCard, {
  type AddToCartState,
  ProductCardSkeleton,
  ProductVisual,
} from "@/app/components/shop/ProductCard";
import { useAuth } from "@/app/context/AuthContext";
import { apiFetch, errorMessage, UnauthorizedError } from "@/lib/api";
import { addToCart, type Product, useFavorites } from "@/lib/shop";

const FEATURES = [
  {
    title: "Boutiques indépendantes",
    text: "Des vendeurs locaux réunis sur une seule plateforme.",
  },
  {
    title: "Avis clients",
    text: "Notes et commentaires laissés par les acheteurs.",
  },
  {
    title: "Contact direct",
    text: "Échangez avec le vendeur avant d'acheter.",
  },
  {
    title: "Suivi des commandes",
    text: "Retrouvez toutes vos commandes dans votre espace.",
  },
];

const STEPS = [
  { title: "Trouvez", text: "Parcourez le catalogue ou recherchez un article précis." },
  { title: "Comparez", text: "Ajoutez vos coups de cœur en favoris et lisez les avis." },
  { title: "Commandez", text: "Validez votre panier et suivez votre commande." },
];

export default function HomePage() {
  const { user, token, logout } = useAuth();
  const favorites = useFavorites();

  const [products, setProducts] = useState<Product[]>([]);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [addStates, setAddStates] = useState<Record<number, AddToCartState>>({});
  const [cartError, setCartError] = useState("");

  const isSeller = user?.role === "vendeur" || user?.role === "seller";

  /* ===================== NOUVEAUTÉS (utilisateur connecté) ===================== */

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    apiFetch<Product[] | { products?: Product[] }>("/products", { signal: controller.signal })
      .then((data) => {
        const list = Array.isArray(data) ? data : data.products || [];
        setProducts(list);
        setLoadedFor(token);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error instanceof UnauthorizedError) logout();
        console.error("Erreur chargement nouveautés :", error);
        setLoadedFor(token);
      });

    return () => controller.abort();
  }, [token, logout]);

  const loading = Boolean(token) && loadedFor !== token;

  const latestProducts = useMemo(
    () =>
      [...products]
        .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
        .slice(0, 8),
    [products]
  );

  const showcase = latestProducts.slice(0, 3);

  const handleAddToCart = useCallback(
    async (productId: number) => {
      setCartError("");
      setAddStates((s) => ({ ...s, [productId]: "adding" }));

      try {
        await addToCart(productId);
        setAddStates((s) => ({ ...s, [productId]: "added" }));
        setTimeout(() => setAddStates((s) => ({ ...s, [productId]: "idle" })), 2000);
      } catch (error) {
        setAddStates((s) => ({ ...s, [productId]: "idle" }));
        if (error instanceof UnauthorizedError) {
          logout();
          openAuthModal("login");
          return;
        }
        setCartError(errorMessage(error, "Impossible d'ajouter le produit au panier."));
      }
    },
    [logout]
  );

  return (
    <div className="min-h-screen bg-page text-ink">
      <Navbar />

      <main>
        {/* ===================== HERO ===================== */}
        <section className="border-b border-line">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-12 md:px-6 md:py-20 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                <span className="h-px w-8 bg-ink" />
                Boutiques indépendantes
              </p>

              <h1 className="mt-6 font-display text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-6xl lg:text-[5rem]">
                Tout ce qu&apos;il vous faut,{" "}
                <span className="bg-[linear-gradient(transparent_62%,var(--accent)_62%)] px-1">
                  au même endroit.
                </span>
              </h1>

              <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-soft">
                Les produits de vendeurs près de chez vous. Comparez les avis, posez vos questions
                directement au vendeur et commandez simplement.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  href="/Produits"
                  className="inline-flex items-center gap-2 rounded-md bg-brand px-6 py-3.5 font-semibold text-on-brand transition hover:bg-brand-hover"
                >
                  Voir le catalogue <ArrowRightIcon size={18} />
                </Link>

                {!user ? (
                  <button
                    type="button"
                    onClick={() => openAuthModal("register")}
                    className="rounded-md border border-ink px-6 py-3.5 font-semibold text-ink transition hover:bg-ink hover:text-page"
                  >
                    Créer un compte
                  </button>
                ) : (
                  <Link
                    href="/Boutique"
                    className="rounded-md border border-ink px-6 py-3.5 font-semibold text-ink transition hover:bg-ink hover:text-page"
                  >
                    Voir les boutiques
                  </Link>
                )}
              </div>
            </div>

            {/* Images à la une (publiées par l'administration) ; à défaut, la vitrine : vrais produits si connecté, sinon rayons d'exemple */}
            <HeroSlides
              fallback={
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {(showcase.length > 0
                ? showcase
                : [
                    { id: 1, name: "Mode" },
                    { id: 4, name: "High-tech" },
                    { id: 5, name: "Maison" },
                    { id: 3, name: "Beauté" },
                  ]
              ).map((item, index) => (
                <Link
                  key={item.id}
                  href={"price" in item ? `/Produits/${item.id}` : "/Produits"}
                  className={`group block ${index % 2 === 1 ? "sm:translate-y-8" : ""}`}
                >
                  <ProductVisual
                    product={item}
                    className="aspect-[4/5] rounded-lg transition group-hover:brightness-95"
                  />
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                    {"price" in item ? (
                      <p className="shrink-0 text-sm text-muted">
                        {Number(item.price).toLocaleString("fr-FR")} FCFA
                      </p>
                    ) : (
                      <ArrowRightIcon size={14} className="text-muted transition group-hover:translate-x-0.5" />
                    )}
                  </div>
                </Link>
              ))}
            </div>
              }
            />
          </div>
        </section>

        {/* ===================== ATOUTS ===================== */}
        <section className="border-b border-line">
          <div className="mx-auto grid max-w-7xl grid-cols-2 px-4 md:px-6 lg:grid-cols-4">
            {FEATURES.map(({ title, text }, index) => (
              <div
                key={title}
                className={`py-6 pr-4 ${index > 0 ? "lg:border-l lg:border-line lg:pl-6" : ""} ${
                  index % 2 === 1 ? "border-l border-line pl-4 lg:pl-6" : ""
                }`}
              >
                <p className="text-sm font-semibold text-ink">{title}</p>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ===================== NOUVEAUTÉS ===================== */}
        <section className="mx-auto max-w-7xl px-4 pt-16 md:px-6">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Nouveautés</h2>
              <p className="mt-1 text-sm text-muted">Les derniers articles ajoutés par nos vendeurs.</p>
            </div>
            {user && (
              <Link
                href="/Produits"
                className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-brand hover:underline sm:flex"
              >
                Tout voir <ArrowRightIcon size={16} />
              </Link>
            )}
          </div>

          {cartError && (
            <p role="alert" className="notice mb-4">
              {cartError}
            </p>
          )}

          {!user ? (
            <div className="flex flex-col items-center rounded-lg border border-line bg-surface px-6 py-14 text-center">
              <h3 className="font-display text-2xl font-semibold text-ink">Connectez-vous pour voir le catalogue</h3>
              <p className="mt-1 max-w-md text-sm text-muted">
                Créez un compte gratuit pour parcourir les produits, enregistrer vos favoris et
                passer commande.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-on-brand transition hover:bg-brand-hover"
                >
                  Se connecter
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("register")}
                  className="rounded-md border border-ink px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-ink hover:text-page"
                >
                  Créer un compte
                </button>
              </div>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 4 }, (_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : latestProducts.length === 0 ? (
            <p className="rounded-lg border border-line bg-surface px-6 py-12 text-center text-sm text-muted">
              Aucun produit pour le moment. Revenez bientôt !
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {latestProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  average={Number(product.average_rating ?? product.rating ?? 0)}
                  reviewCount={product.reviews_count ?? 0}
                  isFavorite={favorites.isFavorite(product.id)}
                  onToggleFavorite={() => favorites.toggle(product.id)}
                  onAddToCart={() => handleAddToCart(product.id)}
                  addState={addStates[product.id]}
                />
              ))}
            </div>
          )}
        </section>

        {/* ===================== COMMENT ÇA MARCHE ===================== */}
        <section className="mx-auto max-w-7xl px-4 pt-24 md:px-6">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Comment ça marche
          </h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map(({ title, text }, index) => (
              <li key={title} className="border-t-2 border-ink pt-5">
                <span className="font-display text-5xl font-semibold text-brand">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-ink">{title}</h3>
                <p className="mt-1 max-w-xs text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ===================== VENDEURS ===================== */}
        <section className="mt-24 border-t border-line bg-surface text-ink">
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-4 py-14 md:flex-row md:items-end md:justify-between md:px-6 md:py-20">
            <div>
              <h2 className="max-w-2xl font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
                {isSeller ? "Gérez votre boutique." : "Vous avez des produits à vendre ?"}
              </h2>
              <p className="mt-4 max-w-xl text-base text-muted">
                {isSeller
                  ? "Ajoutez des articles, suivez vos commandes et répondez à vos clients."
                  : "Ouvrez votre boutique ShopX gratuitement, publiez vos articles et touchez de nouveaux clients."}
              </p>
            </div>

            {isSeller ? (
              <Link
                href="/Vendeur"
                className="inline-flex shrink-0 items-center gap-2 rounded-md bg-accent px-6 py-3.5 font-semibold text-on-accent transition hover:bg-accent-hover"
              >
                Mon espace vendeur <ArrowRightIcon size={18} />
              </Link>
            ) : !user ? (
              <button
                type="button"
                onClick={() => openAuthModal("register")}
                className="inline-flex shrink-0 items-center gap-2 rounded-md bg-accent px-6 py-3.5 font-semibold text-on-accent transition hover:bg-accent-hover"
              >
                Devenir vendeur <ArrowRightIcon size={18} />
              </button>
            ) : null}
          </div>
        </section>
      </main>

      <Footer className="mt-0" />
    </div>
  );
}
