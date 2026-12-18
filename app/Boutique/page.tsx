"use client";
import { API_URL } from "@/lib/config";

import { useEffect, useState } from "react";
import Link from "next/link";

import AnimatedContainer from "@/app/components/AnimatedContainer";
import { ShopsNearby } from "@/components/ShopsNearby";
import Navbar from "@/app/components/Navbar";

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


export default function BoutiquesPage() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchShops = async () => {
      try {
        // Liste publique : visible sans compte (la session est envoyée si elle existe).
        const token = localStorage.getItem("token");

        const response = await fetch(`${API_URL}/shops`, {
          method: "GET",
          headers: {
            Accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        const data = await response.json();

        console.log("STATUT /api/shops :", response.status);
        console.log("RÉPONSE /api/shops :", data);

        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.href = "/";
          return;
        }

        if (!response.ok) {
          throw new Error(
            data.message || "Les boutiques n'ont pas pu être chargées."
          );
        }

        if (!Array.isArray(data)) {
          throw new Error(
            "Les boutiques n'ont pas pu être chargées."
          );
        }

        setShops(data);
      } catch (err) {
        console.error("Erreur boutiques :", err);

        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Impossible de charger les boutiques.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchShops();
  }, []);

  return (
    <main className="min-h-screen bg-page text-ink">
      {/* =========================
          NAVIGATION GLOBALE SHOPX
      ========================== */}

      <Navbar />

      {/* =========================
          CONTENU
      ========================== */}

      <div className="mx-auto max-w-7xl px-6 py-12">
        {/* =========================
            HEADER
        ========================== */}

        <AnimatedContainer>
          <section className="relative mb-12 overflow-hidden rounded-xl border border-line bg-surface p-8 md:p-12">


            <div className="relative">

              <h1 className="max-w-3xl text-4xl font-display font-semibold tracking-tight md:text-6xl">
                Découvrez nos{" "}
                boutiques
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-muted md:text-lg">
                Explorez les boutiques présentes sur ShopX et
                découvrez leurs produits, leurs offres et leurs
                collections.
              </p>

              <div className="mt-7 flex flex-wrap gap-4">
                <Link
                  href="/Produits"
                  className="rounded-md bg-brand px-6 py-3 font-bold transition hover:bg-brand-hover text-on-brand"
                >
                  Voir le catalogue →
                </Link>

                <div className="flex items-center rounded-md border border-line bg-surface-2 px-5 py-3 text-sm text-ink-soft">
                  <span className="ml-2">
                    {shops.length} boutique
                    {shops.length > 1 ? "s" : ""}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </AnimatedContainer>

        {!loading && !error && <ShopsNearby shops={shops} />}

        {/* =========================
            LOADING
        ========================== */}

        {loading && (
          <AnimatedContainer delay={0.1}>
            <div className="flex min-h-[300px] items-center justify-center">
              <div className="text-center">
                <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-line border-t-brand" />

                <p className="text-muted">
                  Chargement des boutiques...
                </p>
              </div>
            </div>
          </AnimatedContainer>
        )}

        {/* =========================
            ERREUR
        ========================== */}

        {!loading && error && (
          <AnimatedContainer delay={0.1}>
            <div role="alert" className="notice mx-auto max-w-2xl">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-2 font-semibold text-ink underline underline-offset-4 hover:text-brand"
              >
                Réessayer
              </button>
            </div>
          </AnimatedContainer>
        )}

        {/* =========================
            AUCUNE BOUTIQUE
        ========================== */}

        {!loading && !error && shops.length === 0 && (
          <AnimatedContainer delay={0.2}>
            <div className="rounded-xl border border-line bg-surface p-12 text-center">

              <h2 className="text-2xl font-bold">
                Aucune boutique disponible
              </h2>

              <p className="mx-auto mt-3 max-w-md text-muted">
                Les boutiques apparaîtront ici lorsqu'elles seront
                créées sur ShopX.
              </p>

              <Link
                href="/Produits"
                className="mt-7 inline-block rounded-md bg-brand px-6 py-3 font-bold transition hover:bg-brand-hover text-on-brand"
              >
                Explorer les produits
              </Link>
            </div>
          </AnimatedContainer>
        )}

        {/* =========================
            BOUTIQUES
        ========================== */}

        {!loading && !error && shops.length > 0 && (
          <>
            <AnimatedContainer delay={0.15}>
              <div className="mb-6 flex items-end justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-widest text-brand">
                    Marketplace
                  </p>

                  <h2 className="mt-1 text-3xl font-bold">
                    Toutes les boutiques
                  </h2>
                </div>

                <span className="hidden rounded-full border border-line bg-surface-2 px-4 py-2 text-sm text-muted sm:block">
                  {shops.length} disponible
                  {shops.length > 1 ? "s" : ""}
                </span>
              </div>
            </AnimatedContainer>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {shops.map((shop, index) => {
                const productCount =
                  shop.products?.length || 0;

                return (
                  <AnimatedContainer
                    key={shop.id}
                    delay={0.2 + index * 0.08}
                  >
                    <div className="group relative h-full overflow-hidden rounded-xl border border-line bg-page p-6 transition duration-300 hover:border-brand/50">

                      {/* Icône */}

                      <div className="relative mb-6 flex items-center justify-between">

                        <span className="rounded-full border border-success/20 bg-success/10 px-3 py-1 text-xs font-semibold text-success">
                          ● Active
                        </span>
                      </div>

                      {/* Nom */}

                      <h2 className="relative text-2xl font-bold transition group-hover:text-brand">
                        {shop.name}
                      </h2>

                      {/* Description */}

                      <p className="mt-3 min-h-[56px] text-sm leading-6 text-muted">
                        {shop.description ||
                          "Cette boutique n'a pas encore ajouté de description."}
                      </p>

                      {/* Produits */}

                      <div className="mt-6 rounded-lg border border-line bg-surface p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted">
                            Produits disponibles
                          </span>

                          <span className="text-lg font-bold text-ink">
                            {productCount}
                          </span>
                        </div>

                        {/* Petite barre */}

                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface">
                          <div
                            className="h-full rounded-full bg-brand text-on-brand"
                            style={{
                              width: `${Math.min(
                                Math.max(
                                  productCount * 10,
                                  8
                                ),
                                100
                              )}%`,
                            }}
                          />
                        </div>
                      </div>

                      {/* Footer carte */}

                      <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
                        <div>
                          <p className="text-xs text-muted">
                            Boutique
                          </p>

                          <p className="mt-1 text-sm font-semibold text-ink-soft">
                            ShopX Store
                          </p>
                        </div>

                        <Link
                          href={`/Boutique/${shop.id}`}
                          className="rounded-md bg-brand px-4 py-2.5 text-sm font-bold transition hover:bg-brand-hover text-on-brand"
                        >
                          Découvrir →
                        </Link>
                      </div>
                    </div>
                  </AnimatedContainer>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* =========================
          FOOTER
      ========================== */}

      <footer className="mt-16 border-t border-line bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} ShopX. Tous droits réservés.
          </p>

          <div className="flex gap-5">
            <Link
              href="/Produits"
              className="transition hover:text-brand"
            >
              Catalogue
            </Link>

            <Link
              href="/Commandes"
              className="transition hover:text-brand"
            >
              Commandes
            </Link>

            <Link
              href="/Compte"
              className="transition hover:text-brand"
            >
              Mon compte
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
