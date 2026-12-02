"use client";
import { API_URL } from "@/lib/config";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import AnimatedContainer from "@/app/components/AnimatedContainer";
import Navbar from "@/app/components/Navbar";
import { useAuth } from "@/app/context/AuthContext";

interface Shop {
  id: number;
  name: string;
  description?: string | null;
}

interface Product {
  id: number;
  user_id: number;
  shop_id: number;
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  created_at: string;
  updated_at: string;
  shop?: Shop | null;
}

interface CartItem {
  id: number;
  quantity: number;
}

interface Conversation {
  id: number;
  unread_count?: number;
}


export default function FavorisPage() {
  const router = useRouter();

  // =====================================================
  // AUTH GLOBAL
  // =====================================================

  const { user } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [unreadNotifications, setUnreadNotifications] =
    useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /*
   * =====================================================
   * DÉCONNEXION
   * =====================================================
   */

  const forceLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    router.push("/Connexion");
  };

  /*
   * =====================================================
   * CHARGER LES FAVORIS
   * =====================================================
   */

  const loadFavorites = () => {
    const storedFavorites =
      localStorage.getItem("shopx_favorites");

    if (!storedFavorites) {
      setFavoriteIds([]);
      return [];
    }

    try {
      const parsed: unknown =
        JSON.parse(storedFavorites);

      if (!Array.isArray(parsed)) {
        setFavoriteIds([]);
        return [];
      }

      const normalized = Array.from(
        new Set(
          parsed
            .map((id) => Number(id))
            .filter((id) => Number.isInteger(id))
        )
      );

      setFavoriteIds(normalized);

      return normalized;
    } catch (err) {
      console.error(
        "Erreur favoris :",
        err
      );

      setFavoriteIds([]);

      return [];
    }
  };

  /*
   * =====================================================
   * PRODUITS
   * =====================================================
   */

  const fetchProducts = async () => {
    try {
      const token =
        localStorage.getItem("token");

      if (!token) {
        forceLogout();
        return;
      }

      const response = await fetch(
        `${API_URL}/products`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        forceLogout();
        return;
      }

      if (!response.ok) {
        throw new Error(
          "Impossible de récupérer les produits."
        );
      }

      const data =
        await response.json();

      const allProducts: Product[] =
        Array.isArray(data)
          ? data
          : data.products || [];

      const storedFavorites =
        localStorage.getItem(
          "shopx_favorites"
        );

      let ids: number[] = [];

      if (storedFavorites) {
        try {
          const parsed: unknown = JSON.parse(
            storedFavorites
          );

          if (Array.isArray(parsed)) {
            ids = Array.from(
              new Set(
                parsed
                  .map((id) => Number(id))
                  .filter((id) => Number.isInteger(id))
              )
            );
          }
        } catch {
          ids = [];
        }
      }

      setFavoriteIds(ids);

      const favoriteProducts =
        allProducts.filter(
          (product) =>
            ids.includes(product.id)
        );

      setProducts(
        favoriteProducts
      );
    } catch (err) {
      console.error(
        "Erreur favoris :",
        err
      );

      setError(
        "Impossible de récupérer vos favoris."
      );
    } finally {
      setLoading(false);
    }
  };

  /*
   * =====================================================
   * PANIER
   * =====================================================
   */

  const fetchCart = async () => {
    try {
      const token =
        localStorage.getItem("token");

      if (!token) return;

      const response =
        await fetch(
          `${API_URL}/cart`,
          {
            headers: {
              Accept:
                "application/json",
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

      if (!response.ok) return;

      const data =
        await response.json();

      const items: CartItem[] =
        Array.isArray(data)
          ? data
          : data.items || [];

      const total =
        items.reduce(
          (sum, item) =>
            sum +
            Number(
              item.quantity || 0
            ),
          0
        );

      setCartCount(total);
    } catch (err) {
      console.error(
        "Erreur panier :",
        err
      );
    }
  };

  /*
   * =====================================================
   * MESSAGES
   * =====================================================
   */

  const fetchMessages = async () => {
    try {
      const token =
        localStorage.getItem("token");

      if (!token) return;

      const response =
        await fetch(
          `${API_URL}/conversations`,
          {
            headers: {
              Accept:
                "application/json",
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

      if (!response.ok) return;

      const data: Conversation[] =
        await response.json();

      const total =
        data.reduce(
          (sum, conversation) =>
            sum +
            (
              conversation.unread_count ||
              0
            ),
          0
        );

      setUnreadMessages(total);
    } catch (err) {
      console.error(
        "Erreur messages :",
        err
      );
    }
  };

  /*
   * =====================================================
   * NOTIFICATIONS
   * =====================================================
   */

  const fetchNotifications =
    async () => {
      try {
        const token =
          localStorage.getItem("token");

        if (!token) return;

        const response =
          await fetch(
            `${API_URL}/notifications`,
            {
              headers: {
                Accept:
                  "application/json",
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        if (!response.ok) return;

        const data =
          await response.json();

        setUnreadNotifications(
          data.unread_count || 0
        );
      } catch (err) {
        console.error(
          "Erreur notifications :",
          err
        );
      }
    };

  /*
   * =====================================================
   * RETIRER DES FAVORIS
   * =====================================================
   */

  const removeFavorite = (
    productId: number
  ) => {
    setFavoriteIds((previous) => {
      const updated = previous.filter(
        (id) => id !== productId
      );

      localStorage.setItem(
        "shopx_favorites",
        JSON.stringify(updated)
      );

      setProducts((currentProducts) =>
        currentProducts.filter(
          (product) => product.id !== productId
        )
      );

      window.dispatchEvent(
        new Event("favoritesUpdated")
      );

      return updated;
    });
  };

  /*
   * =====================================================
   * AJOUTER AU PANIER
   * =====================================================
   */

  const addToCart = async (
    productId: number
  ) => {
    try {
      const token =
        localStorage.getItem("token");

      if (!token) {
        forceLogout();
        return;
      }

      const response =
        await fetch(
          `${API_URL}/cart`,
          {
            method: "POST",
            headers: {
              Accept:
                "application/json",
              "Content-Type":
                "application/json",
              Authorization:
                `Bearer ${token}`,
            },
            body: JSON.stringify({
              product_id:
                productId,
              quantity: 1,
            }),
          }
        );

      const data =
        await response.json();

      if (response.status === 401) {
        forceLogout();
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Impossible d'ajouter le produit au panier."
        );
      }

      await fetchCart();
    } catch (err) {
      console.error(
        "Erreur panier :",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Impossible d'ajouter le produit au panier."
      );
    }
  };

  /*
   * =====================================================
   * INITIALISATION
   * =====================================================
   */

  useEffect(() => {
    const token =
      localStorage.getItem("token");

    if (!token) {
      forceLogout();
      return;
    }

    loadFavorites();

    fetchProducts();
    fetchCart();
    fetchMessages();
    fetchNotifications();
  }, []);

  /*
   * =====================================================
   * RENDU
   * =====================================================
   */

  return (
    <main className="min-h-screen bg-page text-ink">

      {/* =====================================================
          BACKGROUND
      ===================================================== */}


      {/* =====================================================
          NAVIGATION GLOBALE SHOPX
      ===================================================== */}

      <Navbar />

      {/* =====================================================
          CONTENU
      ===================================================== */}

      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">

        {/* =====================================================
            HERO
        ===================================================== */}

        <AnimatedContainer>

          <section className="mb-10 overflow-hidden rounded-xl border border-line bg-surface p-8">

            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">

              <div>


                <h1 className="text-4xl font-display font-semibold md:text-5xl">

                  Mes{" "}

                  favoris

                </h1>

                <p className="mt-4 max-w-xl text-sm leading-7 text-muted">
                  Retrouvez ici les produits
                  que vous souhaitez garder
                  de côté.
                </p>

              </div>

              <div className="rounded-lg border border-danger/15 bg-danger/[0.04] px-6 py-5">

                <p className="text-[9px] uppercase tracking-wider text-muted">
                  Produits favoris
                </p>

                <p className="mt-1 text-3xl font-display font-semibold text-danger">
                  {products.length}
                </p>

              </div>

            </div>

          </section>

        </AnimatedContainer>

        {/* =====================================================
            ERREUR
        ===================================================== */}

        {error && (

          <AnimatedContainer delay={0.1}>

            <div role="alert" className="notice mb-8">
              {error}
            </div>

          </AnimatedContainer>

        )}

        {/* =====================================================
            CHARGEMENT
        ===================================================== */}

        {loading ? (

          <AnimatedContainer delay={0.15}>

            <div className="flex min-h-[300px] items-center justify-center">

              <div className="text-center">

                <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-line border-r-danger border-t-danger" />

                <p className="text-sm text-muted">
                  Chargement de vos favoris...
                </p>

              </div>

            </div>

          </AnimatedContainer>

        ) : products.length === 0 ? (

          /* =====================================================
             AUCUN FAVORI
          ===================================================== */

          <AnimatedContainer delay={0.2}>

            <div className="rounded-xl border border-line bg-surface p-14 text-center">

              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-lg border border-danger/15 bg-danger/[0.05] text-3xl text-danger">
                ♡
              </div>

              <h2 className="text-xl font-bold">
                Aucun favori
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
                Ajoutez des produits à vos
                favoris depuis le catalogue
                ShopX pour les retrouver ici.
              </p>

              <Link
                href="/Produits"
                className="mt-6 inline-flex rounded-md bg-brand px-6 py-3 text-sm font-bold text-on-brand transition"
              >
                Découvrir les produits
              </Link>

            </div>

          </AnimatedContainer>

        ) : (

          /* =====================================================
             PRODUITS FAVORIS
          ===================================================== */

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

            {products.map(
              (
                product,
                index
              ) => (

                <AnimatedContainer
                  key={product.id}
                  delay={
                    0.2 +
                    index * 0.06
                  }
                >

                  <article className="group relative overflow-hidden rounded-xl border border-line bg-surface transition duration-300 hover:border-danger/30">

                    <div className="absolute left-0 right-0 top-0 h-px bg-danger opacity-60" />

                    {/* =================================================
                        PRODUIT
                    ================================================= */}

                    <div className="relative border-b border-line p-6">

                      <div className="mb-5 flex items-start justify-between">

                        <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-brand/20 bg-brand/10 text-3xl text-brand">
                          ◈
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            removeFavorite(
                              product.id
                            )
                          }
                          className="flex h-11 w-11 items-center justify-center rounded-md border border-danger/30 bg-danger/10 text-xl text-danger transition hover:border-danger/50 hover:bg-danger/20"
                          title="Retirer des favoris"
                          aria-label="Retirer des favoris"
                        >
                          ♥
                        </button>

                      </div>

                      <h2 className="line-clamp-1 text-xl font-bold">
                        {product.name}
                      </h2>

                      <p className="mt-2 min-h-[42px] text-sm leading-6 text-muted">
                        {product.description ||
                          "Aucune description disponible."}
                      </p>

                    </div>

                    {/* =================================================
                        INFORMATIONS
                    ================================================= */}

                    <div className="p-6">

                      {/* BOUTIQUE */}

                      {product.shop && (

                        <button
                          type="button"
                          onClick={() =>
                            router.push(
                              `/Boutique/${product.shop?.id}`
                            )
                          }
                          className="mb-5 flex w-full items-center gap-3 rounded-lg border border-line bg-surface p-4 text-left transition hover:border-brand/20 hover:bg-brand/[0.04]"
                        >

                          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-brand/15 bg-brand/10 text-brand">
                            ◇
                          </div>

                          <div className="min-w-0">

                            <p className="text-[9px] uppercase tracking-wider text-muted">
                              Boutique
                            </p>

                            <p className="truncate text-sm font-bold text-brand">
                              {product.shop.name}
                            </p>

                          </div>

                        </button>

                      )}

                      {/* PRIX / STOCK */}

                      <div className="flex items-end justify-between">

                        <div>

                          <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                            Prix
                          </p>

                          <p className="mt-1 text-2xl font-display font-semibold text-brand">

                            {Number(
                              product.price
                            ).toLocaleString(
                              "fr-FR"
                            )}{" "}

                            <span className="text-sm text-brand">
                              FCFA
                            </span>

                          </p>

                        </div>

                        <div className="text-right">

                          <p className="text-[9px] uppercase tracking-wider text-muted">
                            Stock
                          </p>

                          <p
                            className={`mt-1 text-lg font-bold ${
                              product.stock > 0
                                ? "text-success"
                                : "text-danger"
                            }`}
                          >
                            {product.stock}
                          </p>

                        </div>

                      </div>

                      {/* PANIER */}

                      <button
                        type="button"
                        onClick={() =>
                          addToCart(
                            product.id
                          )
                        }
                        disabled={
                          product.stock <= 0
                        }
                        className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-brand px-5 py-3 text-sm font-bold text-on-brand transition disabled:cursor-not-allowed disabled:bg-surface disabled:bg-none disabled:text-muted"
                      >
                        {product.stock > 0
                          ? "Ajouter au panier"
                          : "Rupture de stock"}
                      </button>

                    </div>

                  </article>

                </AnimatedContainer>

              )
            )}

          </div>

        )}

      </div>

    </main>
  );
}