"use client";
import { API_URL } from "@/lib/config";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import AnimatedContainer from "@/app/components/AnimatedContainer";

import Navbar from "@/app/components/Navbar";
interface Shop {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: number | string;
  stock: number;
  shop?: Shop | null;
  user?: {
    id: number;
    name: string;
  } | null;
}


// useSearchParams doit être sous une frontière <Suspense>, sinon `next build` échoue
// (doc Next : use-search-params.md).
export default function RecherchePage() {
  return (
    <Suspense fallback={null}>
      <RechercheContent />
    </Suspense>
  );
}

function RechercheContent() {
  const searchParams = useSearchParams();

  const query = searchParams.get("q")?.trim() || "";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const searchProducts = async () => {
      if (!query) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/products/search?q=${encodeURIComponent(query)}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
          }
        );

        if (!response.ok) {
          const data = await response.json().catch(() => null);

          throw new Error(
            data?.message || "La recherche n'a pas fonctionné. Réessayez."
          );
        }

        const data = await response.json();

        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Erreur recherche :", err);

        setError(
          err instanceof Error
            ? err.message
            : "Impossible d'effectuer la recherche."
        );

        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    searchProducts();
  }, [query]);

  return (
    <main className="min-h-screen bg-page text-ink">

      {/* ========================================================= */}
      {/* ARRIÈRE-PLAN                                              */}

      {/* ========================================================= */}
      {/* HEADER                                                     */}
      {/* ========================================================= */}

      <Navbar />

      {/* ========================================================= */}
      {/* CONTENU                                                     */}
      {/* ========================================================= */}

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-12">

        {/* ======================================================= */}
        {/* TITRE                                                     */}
        {/* ======================================================= */}

        <AnimatedContainer delay={0}>
          <div className="mb-10">

            <p className="mb-2 text-sm font-medium uppercase tracking-widest text-brand">
              Recherche ShopX
            </p>

            <h1 className="text-3xl font-display font-semibold tracking-tight sm:text-4xl">
              Résultats pour{" "}
              « {query} »
            </h1>

            {!loading && !error && (
              <p className="mt-3 text-sm text-muted">
                {products.length}{" "}
                {products.length > 1
                  ? "produits trouvés"
                  : "produit trouvé"}
              </p>
            )}

          </div>
        </AnimatedContainer>

        {/* ======================================================= */}
        {/* CHARGEMENT                                                */}
        {/* ======================================================= */}

        {loading && (
          <AnimatedContainer delay={0.1}>
            <div className="flex min-h-[300px] items-center justify-center">

              <div className="text-center">

                <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-line border-t-brand" />

                <p className="text-sm text-muted">
                  Recherche des produits...
                </p>

              </div>

            </div>
          </AnimatedContainer>
        )}

        {/* ======================================================= */}
        {/* ERREUR                                                    */}
        {/* ======================================================= */}

        {!loading && error && (
          <AnimatedContainer delay={0.1}>
            <p role="alert" className="notice">{error}</p>
          </AnimatedContainer>
        )}

        {/* ======================================================= */}
        {/* AUCUN RÉSULTAT                                            */}
        {/* ======================================================= */}

        {!loading && !error && products.length === 0 && (
          <AnimatedContainer delay={0.15}>
            <div className="flex min-h-[350px] items-center justify-center rounded-xl border border-line bg-surface px-6">

              <div className="max-w-md text-center">


                <h2 className="text-2xl font-bold">
                  Aucun produit trouvé
                </h2>

                <p className="mt-3 text-sm leading-6 text-muted">
                  Aucun produit ne correspond à votre recherche
                  <span className="font-semibold text-ink-soft">
                    {" "}
                    « {query} »
                  </span>
                  .
                </p>

                <Link
                  href="/Produits"
                  className="mt-6 inline-flex rounded-md bg-brand px-6 py-3 text-sm font-bold text-on-brand transition"
                >
                  Parcourir les produits
                </Link>

              </div>

            </div>
          </AnimatedContainer>
        )}

        {/* ======================================================= */}
        {/* PRODUITS                                                  */}
        {/* ======================================================= */}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {products.map((product, index) => (
              <AnimatedContainer
                key={product.id}
                delay={0.1 + index * 0.08}
              >
                <article
                  className="group overflow-hidden rounded-lg border border-line bg-surface transition duration-300 hover:border-brand/30"
                >

                  {/* Image / aperçu */}
                  <div className="relative flex h-52 items-center justify-center overflow-hidden bg-page">



                    {/* Stock */}
                    <div className="absolute right-3 top-3">

                      {product.stock > 0 ? (
                        <span className="rounded-full border border-success/20 bg-success/10 px-3 py-1 text-[11px] font-semibold text-success">
                          En stock
                        </span>
                      ) : (
                        <span className="rounded-full border border-danger/20 bg-danger/10 px-3 py-1 text-[11px] font-semibold text-danger">
                          Rupture
                        </span>
                      )}

                    </div>

                  </div>

                  {/* Informations */}
                  <div className="p-5">

                    <h2 className="line-clamp-1 text-lg font-bold text-ink">
                      {product.name}
                    </h2>

                    <p className="mt-2 line-clamp-2 min-h-[40px] text-sm leading-5 text-muted">
                      {product.description ||
                        "Aucune description disponible."}
                    </p>

                    {/* Boutique */}
                    {product.shop && (
                      <p className="mt-4 text-xs text-muted">
                        Boutique :{" "}
                        <span className="font-medium text-ink-soft">
                          {product.shop.name}
                        </span>
                      </p>
                    )}

                    {/* Prix */}
                    <div className="mt-5 flex items-center justify-between">

                      <div>

                        <p className="text-xs text-muted">
                          Prix
                        </p>

                        <p className="text-xl font-bold text-brand">
                          {Number(product.price).toLocaleString(
                            "fr-FR"
                          )}{" "}
                          <span className="text-sm font-semibold">
                            FCFA
                          </span>
                        </p>

                      </div>

                      <Link
                        href={`/Produits/${product.id}`}
                        className="rounded-md bg-brand px-4 py-2 text-xs font-bold text-on-brand transition"
                      >
                        Voir
                      </Link>

                    </div>

                  </div>

                </article>
              </AnimatedContainer>
            ))}

          </div>
        )}

      </section>
    </main>
  );
}
