"use client";
import { API_URL } from "@/lib/config";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AnimatedContainer from "@/app/components/AnimatedContainer";

import Navbar from "@/app/components/Navbar";
import { RouteMap } from "@/components/maps/RouteMap";
import { positionOf } from "@/lib/geo";
interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

interface Shop {
  id: number;
  user_id: number;
  name: string;
  description: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  products?: Product[];
}


export default function BoutiqueDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /*
  |--------------------------------------------------------------------------
  | RÉCUPÉRER LA BOUTIQUE
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const fetchShop = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Vous devez être connecté.");
          setLoading(false);
          return;
        }

        const shopId = params.id;

        const response = await fetch(
          `${API_URL}/shops/${shopId}`,
          {
            method: "GET",

            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        console.log(
          "STATUT boutique :",
          response.status
        );

        console.log(
          "RÉPONSE boutique :",
          data
        );

        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          router.push("/");
          return;
        }

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Cette boutique n'a pas pu être chargée."
          );
        }

        setShop(data);
      } catch (err) {
        console.error(
          "Erreur boutique :",
          err
        );

        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError(
            "Impossible de charger la boutique."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchShop();
  }, [params.id, router]);

  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <main className="min-h-screen overflow-hidden bg-page text-ink">


        <div className="relative flex min-h-screen items-center justify-center px-6">

          <AnimatedContainer>

            <div className="text-center">

              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-lg border border-brand/20 bg-brand/10">

                <div className="h-7 w-7 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />

              </div>

              <h1 className="text-xl font-bold">
                Chargement de la boutique
              </h1>

              <p className="mt-2 text-sm text-muted">
                Récupération des informations...
              </p>

            </div>

          </AnimatedContainer>

        </div>

      </main>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | ERREUR
  |--------------------------------------------------------------------------
  */

  if (error || !shop) {
    return (
      <main className="min-h-screen overflow-hidden bg-page text-ink">


        <div className="relative mx-auto flex min-h-screen max-w-3xl items-center justify-center px-6">

          <AnimatedContainer>

            <div className="mx-auto max-w-md">
              <h1 className="font-display text-2xl font-semibold">Boutique introuvable</h1>
              <p className="mt-2 text-sm text-muted">
                {error || "Cette boutique n'existe pas ou a été fermée."}
              </p>
              <button type="button" onClick={() => router.push("/Boutique")} className="mt-5 inline-flex text-sm font-semibold text-ink underline underline-offset-4 hover:text-brand">
                ← Retour aux boutiques
              </button>
            </div>

          </AnimatedContainer>

        </div>

      </main>
    );
  }

  const productCount =
    shop.products?.length || 0;

  /*
  |--------------------------------------------------------------------------
  | PAGE
  |--------------------------------------------------------------------------
  */

  return (
    <main className="min-h-screen overflow-hidden bg-page text-ink">
      <Navbar />

      {/* ========================================================= */}
      {/* LUEURS DE FOND */}

      <div className="relative mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">

        {/* ========================================================= */}
        {/* RETOUR */}
        {/* ========================================================= */}

        <AnimatedContainer>

          <button
            onClick={() =>
              router.push("/Boutique")
            }
            className="group mb-8 inline-flex items-center gap-2 rounded-md border border-line bg-surface px-4 py-2.5 text-sm font-medium text-muted transition hover:border-brand/30 hover:bg-brand/[0.06] hover:text-brand"
          >

            <span className="transition-transform">
              ←
            </span>

            Retour aux boutiques

          </button>

        </AnimatedContainer>

        {/* ========================================================= */}
        {/* HERO BOUTIQUE */}
        {/* ========================================================= */}

        <AnimatedContainer delay={0.1}>

          <section className="relative overflow-hidden rounded-xl border border-line bg-surface">



            <div className="relative p-7 sm:p-10 lg:p-12">

              <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

                {/* IDENTITÉ */}

                <div className="flex flex-col gap-6 sm:flex-row sm:items-center">

                  <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-brand/20 bg-brand/15 text-5xl">

                    

                    <div className="absolute -bottom-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full border-4 border-line bg-success text-on-brand">

                      <span className="h-2 w-2 rounded-full bg-ink" />

                    </div>

                  </div>

                  <div>

                    <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand">

                      <span className="h-1.5 w-1.5 rounded-full bg-brand text-on-brand" />

                      Boutique ShopX

                    </div>

                    <h1 className="text-3xl font-display font-semibold tracking-tight sm:text-4xl lg:text-5xl">

                      {shop.name}

                    </h1>

                    <p className="mt-3 max-w-2xl leading-7 text-muted">

                      {shop.description ||
                        "Découvrez les produits proposés par cette boutique ShopX."}

                    </p>

                  </div>

                </div>

                {/* STATISTIQUE */}

                <div className="flex shrink-0 gap-3">

                  <div className="rounded-lg border border-line bg-surface px-5 py-4">

                    <p className="text-xs uppercase tracking-wider text-muted">
                      Produits
                    </p>

                    <p className="mt-1 text-2xl font-display font-semibold text-ink">
                      {productCount}
                    </p>

                  </div>

                  <div className="rounded-lg border border-line bg-surface px-5 py-4">

                    <p className="text-xs uppercase tracking-wider text-muted">
                      Statut
                    </p>

                    <div className="mt-2 flex items-center gap-2">

                      <span className="h-2 w-2 rounded-full bg-success text-on-brand" />

                      <span className="text-sm font-semibold text-success">
                        Active
                      </span>

                    </div>

                  </div>

                </div>

              </div>

            </div>

          </section>

        </AnimatedContainer>

        {/* Plan d'accès et itinéraire pas à pas (si la boutique a indiqué sa position) */}
        {positionOf(shop) && (
          <section aria-labelledby="plan-acces" className="mt-12">
            <h2 id="plan-acces" className="mb-4 font-display text-2xl font-semibold">
              Plan d’accès et itinéraire
            </h2>
            <RouteMap pharmacy={shop} />
          </section>
        )}

        {/* ========================================================= */}
        {/* PRODUITS */}
        {/* ========================================================= */}

        <AnimatedContainer delay={0.2}>

          <section className="mt-12">

            <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">

              <div>

                <p className="text-sm font-semibold uppercase tracking-wider text-muted">
                  Catalogue
                </p>

                <h2 className="mt-1 text-2xl font-display font-semibold sm:text-3xl">
                  Produits de la boutique
                </h2>

              </div>

              <div className="text-sm text-muted">

                {productCount}{" "}
                {productCount > 1
                  ? "produits"
                  : "produit"}

              </div>

            </div>

            {/* AUCUN PRODUIT */}

            {!shop.products ||
            shop.products.length === 0 ? (

              <AnimatedContainer delay={0.3}>

                <div className="rounded-xl border border-line bg-surface p-12 text-center">


                  <h3 className="text-xl font-bold">
                    Aucun produit
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-muted">
                    Cette boutique ne contient
                    actuellement aucun produit.
                  </p>

                </div>

              </AnimatedContainer>

            ) : (

              /* PRODUITS */

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                {shop.products.map(
                  (product, index) => (

                    <AnimatedContainer
                      key={product.id}
                      delay={
                        0.3 + index * 0.08
                      }
                    >

                      <article className="group relative h-full overflow-hidden rounded-xl border border-line bg-surface p-5 transition duration-300 hover:border-brand/30">


                        {/* TOP */}

                        <div className="relative mb-6 flex items-start justify-between">


                          <span
                            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                              product.stock > 0
                                ? "border-success/20 bg-success/10 text-success"
                                : "border-danger/20 bg-danger/10 text-danger"
                            }`}
                          >
                            {product.stock > 0
                              ? "Disponible"
                              : "Rupture"}
                          </span>

                        </div>

                        {/* NOM */}

                        <h3 className="relative text-xl font-bold transition group-hover:text-brand">
                          {product.name}
                        </h3>

                        {/* PRIX */}

                        <div className="mt-5">

                          <p className="text-xs uppercase tracking-wider text-muted">
                            Prix
                          </p>

                          <p className="mt-1 text-2xl font-display font-semibold text-brand">

                            {Number(
                              product.price
                            ).toLocaleString(
                              "fr-FR"
                            )}{" "}

                            <span className="text-sm font-semibold text-brand/70">
                              FCFA
                            </span>

                          </p>

                        </div>

                        {/* STOCK */}

                        <div className="mt-5 border-t border-line pt-4">

                          <div className="flex items-center justify-between">

                            <span className="text-sm text-muted">
                              Stock disponible
                            </span>

                            <span
                              className={`text-sm font-bold ${
                                product.stock >
                                0
                                  ? "text-success"
                                  : "text-danger"
                              }`}
                            >
                              {product.stock}
                            </span>

                          </div>

                          {/* BARRE STOCK */}

                          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">

                            <div
                              className={`h-full rounded-full transition-all ${
                                product.stock > 0
                                  ? "bg-brand text-on-brand"
                                  : "bg-danger text-on-brand"
                              }`}
                              style={{
                                width:
                                  product.stock >
                                  0
                                    ? `${Math.min(
                                        product.stock *
                                          10,
                                        100
                                      )}%`
                                    : "0%",
                              }}
                            />

                          </div>

                        </div>

                        {/* BOUTON */}

                        <button
                          type="button"
                          disabled={
                            product.stock <= 0
                          }
                          onClick={() =>
                            router.push(
                              "/Commandes"
                            )
                          }
                          className="mt-6 w-full rounded-md bg-brand px-4 py-3.5 font-bold transition disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted text-on-brand"
                        >
                          {product.stock > 0
                            ? "Commander →"
                            : "Rupture de stock"}
                        </button>

                      </article>

                    </AnimatedContainer>

                  )
                )}

              </div>

            )}

          </section>

        </AnimatedContainer>

        {/* ========================================================= */}
        {/* BAS DE PAGE */}
        {/* ========================================================= */}

        <AnimatedContainer delay={0.4}>

          <div className="mt-14 rounded-xl border border-brand/10 bg-brand/[0.06] p-6 sm:p-8">

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

              <div>

                
                <h3 className="mt-1 text-lg font-bold">
                  Trouvez ce qu'il vous faut.
                </h3>

                <p className="mt-1 text-sm text-muted">
                  Découvrez toutes les boutiques
                  disponibles sur ShopX.
                </p>

              </div>

              <button
                onClick={() =>
                  router.push("/Boutique")
                }
                className="shrink-0 rounded-md border border-brand/20 bg-brand/10 px-5 py-3 font-semibold text-brand transition hover:bg-brand/20 hover:text-brand"
              >
                Voir toutes les boutiques →
              </button>

            </div>

          </div>

        </AnimatedContainer>

      </div>

    </main>
  );
}