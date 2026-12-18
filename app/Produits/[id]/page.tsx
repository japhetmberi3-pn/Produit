"use client";
import { API_URL } from "@/lib/config";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ProductOffers } from "@/components/ProductOffers";
import AnimatedContainer from "@/app/components/AnimatedContainer";

import Navbar from "@/app/components/Navbar";
interface Shop {
  id: number;
  name: string;
}

interface User {
  id: number;
  name: string;
  email?: string;
  profile_photo?: string | null;
  profile_photo_url?: string | null;
}

interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: number | string;
  stock: number;
  shop?: Shop | null;
  user?: User | null;
}


export default function ProduitDetailPage() {
  const params = useParams();
  const router = useRouter();

  const productId = params.id;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  /*
  |--------------------------------------------------------------------------
  | Récupération du produit
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) {
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/products/${productId}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
          }
        );

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.message || "Impossible de récupérer le produit."
          );
        }

        setProduct(data);
      } catch (err) {
        console.error("Erreur produit :", err);

        setError(
          err instanceof Error
            ? err.message
            : "Impossible de récupérer le produit."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  /*
  |--------------------------------------------------------------------------
  | Ajouter au panier
  |--------------------------------------------------------------------------
  */

  const handleAddToCart = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/Compte");
      return;
    }

    if (!product) {
      return;
    }

    setAddingToCart(true);
    setCartMessage("");

    try {
      const response = await fetch(`${API_URL}/cart`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          product_id: product.id,
          quantity,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Impossible d'ajouter le produit au panier."
        );
      }

      setCartMessage("Produit ajouté au panier !");

      setTimeout(() => {
        setCartMessage("");
      }, 3000);
    } catch (err) {
      console.error("Erreur panier :", err);

      setCartMessage(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue."
      );
    } finally {
      setAddingToCart(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Chargement
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <main className="min-h-screen bg-page text-ink">
        <div className="flex min-h-screen items-center justify-center">
          <AnimatedContainer>
            <div className="text-center">
              <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-line border-t-brand" />

              <p className="text-sm text-muted">
                Chargement du produit...
              </p>
            </div>
          </AnimatedContainer>
        </div>
      </main>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | Erreur
  |--------------------------------------------------------------------------
  */

  if (error || !product) {
    return (
      <main className="min-h-screen bg-page px-6 py-24 text-ink">
        <AnimatedContainer>
          <div className="mx-auto max-w-md">
            <h1 className="font-display text-2xl font-semibold">Produit introuvable</h1>
            <p className="mt-2 text-sm text-muted">
              {error || "Ce produit n'existe pas ou a été retiré."}
            </p>
            <Link href="/Produits" className="mt-5 inline-flex text-sm font-semibold text-ink underline underline-offset-4 hover:text-brand">
              ← Retour aux produits
            </Link>
          </div>
        </AnimatedContainer>
      </main>
    );
  }

  const price = Number(product.price);
  const isAvailable = product.stock > 0;

  return (
    <main className="relative min-h-screen overflow-hidden bg-page text-ink">

      {/* ========================================================= */}
      {/* DÉCORATIONS                                               */}

      {/* ========================================================= */}
      {/* HEADER                                                     */}
      {/* ========================================================= */}

      <Navbar />

      {/* ========================================================= */}
      {/* CONTENU                                                    */}
      {/* ========================================================= */}

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-12 lg:py-20">

        {/* Fil d'Ariane */}
        <AnimatedContainer delay={0}>
          <div className="mb-8">
            <Link
              href="/Produits"
              className="text-sm text-muted transition hover:text-brand"
            >
              ← Retour aux produits
            </Link>
          </div>
        </AnimatedContainer>

        {/* ======================================================= */}
        {/* FICHE                                                    */}
        {/* ======================================================= */}

        <div className="grid gap-8 lg:grid-cols-2">

          {/* ===================================================== */}
          {/* VISUEL PRODUIT                                        */}
          {/* ===================================================== */}

          <AnimatedContainer delay={0.1}>
            <div className="relative overflow-hidden rounded-xl border border-line bg-surface transition duration-500 hover:border-brand/20">


              <div className="relative flex min-h-[450px] items-center justify-center">


                {/* Badge stock */}
                <AnimatedContainer delay={0.35}>
                  <div className="absolute right-5 top-5">

                    {isAvailable ? (
                      <span className="rounded-full border border-success/20 bg-success/10 px-4 py-2 text-xs font-bold text-success">
                        En stock
                      </span>
                    ) : (
                      <span className="rounded-full border border-danger/20 bg-danger/10 px-4 py-2 text-xs font-bold text-danger">
                        Rupture de stock
                      </span>
                    )}

                  </div>
                </AnimatedContainer>

              </div>
            </div>
          </AnimatedContainer>

          {/* ===================================================== */}
          {/* INFORMATIONS                                          */}
          {/* ===================================================== */}

          <AnimatedContainer delay={0.2}>
            <div className="flex flex-col justify-center">

              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
                Produit ShopX
              </p>

              <h1 className="text-4xl font-display font-semibold leading-tight tracking-tight sm:text-5xl">
                {product.name}
              </h1>

              {/* Prix */}
              <AnimatedContainer delay={0.3}>
                <div className="mt-6">

                  <p className="text-sm text-muted">
                    Prix
                  </p>

                  <p className="mt-1 text-3xl font-display font-semibold text-brand">
                    {price.toLocaleString("fr-FR")}{" "}
                    <span className="text-lg">
                      FCFA
                    </span>
                  </p>

                </div>
              </AnimatedContainer>

              {/* Description */}
              <AnimatedContainer delay={0.4}>
                <div className="mt-8 border-t border-line pt-7">

                  <h2 className="text-sm font-bold uppercase tracking-wider text-ink-soft">
                    Description
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-muted">
                    {product.description ||
                      "Aucune description disponible pour ce produit."}
                  </p>

                </div>
              </AnimatedContainer>

              {/* Boutique */}
              {product.shop && (
                <AnimatedContainer delay={0.5}>
                  <div className="mt-7 rounded-lg border border-line bg-surface p-4 transition duration-300 hover:border-brand/20 hover:bg-surface-2">

                    <p className="text-xs uppercase tracking-wider text-muted">
                      Boutique
                    </p>

                    <p className="mt-1 font-semibold text-ink">
                      {product.shop.name}
                    </p>

                  </div>
                </AnimatedContainer>
              )}

              {/* ================================================= */}
              {/* VENDEUR                                            */}
              {/* ================================================= */}

              {product.user && (
                <AnimatedContainer delay={0.6}>
                  <div className="mt-4 flex items-center gap-4 rounded-lg border border-line bg-surface p-4 transition duration-300 hover:border-brand/20 hover:bg-surface-2">

                    {/* Photo vendeur */}
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand/30 text-sm font-bold text-brand ring-1 ring-brand/20">
                      {product.user.profile_photo_url ? (
                        <img
                          src={product.user.profile_photo_url}
                          alt={product.user.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        product.user.name
                          .charAt(0)
                          .toUpperCase()
                      )}
                    </div>

                    {/* Informations vendeur */}
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-wider text-muted">
                        Vendeur
                      </p>

                      <p className="mt-1 truncate font-semibold text-ink">
                        {product.user.name}
                      </p>

                      {product.user.email && (
                        <p className="mt-0.5 truncate text-xs text-muted">
                          {product.user.email}
                        </p>
                      )}
                    </div>

                  </div>
                </AnimatedContainer>
              )}

              {/* Stock */}
              <AnimatedContainer delay={0.7}>
                <div className="mt-5 flex items-center gap-2 text-sm">

                  <span className="text-muted">
                    Disponibilité :
                  </span>

                  <span
                    className={
                      isAvailable
                        ? "font-semibold text-success"
                        : "font-semibold text-danger"
                    }
                  >
                    {isAvailable
                      ? `${product.stock} disponible${
                          product.stock > 1 ? "s" : ""
                        }`
                      : "Indisponible"}
                  </span>

                </div>
              </AnimatedContainer>

              {/* ================================================= */}
              {/* ACTIONS                                           */}
              {/* ================================================= */}

              {isAvailable && (
                <AnimatedContainer delay={0.8}>
                  <div className="mt-8">

                    <div className="flex items-center gap-4">

                      {/* Quantité */}
                      <div className="flex items-center overflow-hidden rounded-md border border-line bg-surface">

                        <button
                          type="button"
                          onClick={() =>
                            setQuantity((current) =>
                              Math.max(1, current - 1)
                            )
                          }
                          className="px-4 py-3 text-lg text-muted transition hover:bg-surface-2 hover:text-ink"
                        >
                          −
                        </button>

                        <span className="min-w-[45px] text-center text-sm font-bold">
                          {quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            setQuantity((current) =>
                              Math.min(
                                product.stock,
                                current + 1
                              )
                            )
                          }
                          className="px-4 py-3 text-lg text-muted transition hover:bg-surface-2 hover:text-ink"
                        >
                          +
                        </button>

                      </div>

                      {/* Ajouter */}
                      <button
                        type="button"
                        onClick={handleAddToCart}
                        disabled={addingToCart}
                        className="flex-1 rounded-md bg-brand px-6 py-3.5 text-sm font-bold text-on-brand transition duration-300 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {addingToCart
                          ? "Ajout..."
                          : "Ajouter au panier"}
                      </button>

                    </div>

                    {/* Message panier */}
                    {cartMessage && (
                      <AnimatedContainer delay={0}>
                        <div
                          className={`mt-4 rounded-md border p-3 text-center text-sm ${
                            cartMessage.includes("ajouté")
                              ? "border-success/20 bg-success/10 text-success"
                              : "border-danger/20 bg-danger/10 text-danger"
                          }`}
                        >
                          {cartMessage}
                        </div>
                      </AnimatedContainer>
                    )}

                  </div>
                </AnimatedContainer>
              )}

              {!isAvailable && (
                <AnimatedContainer delay={0.8}>
                  <div className="notice mt-8">
                    Ce produit est actuellement indisponible.
                  </div>
                </AnimatedContainer>
              )}

            </div>
          </AnimatedContainer>

        </div>

        {productId && <ProductOffers productId={String(productId)} />}
      </section>
    </main>
  );
}