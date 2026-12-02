"use client";
import { API_URL } from "@/lib/config";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import AnimatedContainer from "@/app/components/AnimatedContainer";

import Navbar from "@/app/components/Navbar";
interface Product {
  id: number;
  user_id: number;
  shop_id: number;
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  created_at?: string;
  updated_at?: string;
}

interface Shop {
  id: number;
  user_id: number;
  name: string;
  description: string | null;
  products?: Product[];
}

interface ProductForm {
  name: string;
  description: string;
  price: string;
  stock: string;
}


export default function MaBoutiquePage() {
  const [shop, setShop] = useState<Shop | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [productForm, setProductForm] =
    useState<ProductForm>({
      name: "",
      description: "",
      price: "",
      stock: "",
    });

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [creatingProduct, setCreatingProduct] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [productError, setProductError] =
    useState("");
  const [productSuccess, setProductSuccess] =
    useState("");

  /**
   * =========================
   * RÉCUPÉRER LA BOUTIQUE
   * =========================
   */
  const fetchShop = async () => {
    try {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      console.log("Utilisateur connecté :", storedUser);

      if (!token) {
        setError("Vous devez être connecté.");
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/shop`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      console.log(
        "GET /api/shop - statut :",
        response.status
      );

      console.log(
        "GET /api/shop - réponse :",
        data
      );

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
        return;
      }

      if (response.status === 404) {
        setShop(null);
        setLoading(false);
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Impossible de récupérer votre boutique."
        );
      }

      setShop(data);
    } catch (err) {
      console.error("Erreur boutique :", err);

      setError(
        err instanceof Error
          ? err.message
          : "Impossible de récupérer votre boutique."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShop();
  }, []);

  /**
   * =========================
   * CRÉER LA BOUTIQUE
   * =========================
   */
  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setCreating(true);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Vous devez être connecté.");
        return;
      }

      const response = await fetch(`${API_URL}/shop`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
        }),
      });

      const data = await response.json();

      console.log(
        "POST /api/shop - statut :",
        response.status
      );

      console.log(
        "POST /api/shop - réponse :",
        data
      );

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Impossible de créer la boutique."
        );
      }

      setShop(data.shop);

      setName("");
      setDescription("");

      setSuccess(
        "Votre boutique a été créée avec succès."
      );
    } catch (err) {
      console.error(
        "Erreur création boutique :",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue."
      );
    } finally {
      setCreating(false);
    }
  };

  /**
   * =========================
   * CHANGEMENT FORMULAIRE PRODUIT
   * =========================
   */
  const handleProductChange = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setProductForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /**
   * =========================
   * AJOUTER UN PRODUIT
   * =========================
   */
  const handleProductSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setProductError("");
    setProductSuccess("");
    setCreatingProduct(true);

    try {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      console.log(
        "========== AJOUT PRODUIT =========="
      );

      console.log("Utilisateur :", storedUser);
      console.log("Boutique actuelle :", shop);

      if (!token) {
        setProductError(
          "Vous devez être connecté."
        );
        return;
      }

      if (!shop) {
        setProductError(
          "Vous devez d'abord créer votre boutique."
        );
        return;
      }

      const response = await fetch(
        `${API_URL}/products`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: productForm.name.trim(),
            description:
              productForm.description.trim() || null,
            price: Number(productForm.price),
            stock: Number(productForm.stock),
          }),
        }
      );

      const data = await response.json();

      console.log(
        "POST /api/products - statut :",
        response.status
      );

      console.log(
        "POST /api/products - réponse :",
        data
      );

      if (response.status === 401) {
        setProductError(
          "Votre session a expiré. Reconnectez-vous."
        );
        return;
      }

      if (response.status === 403) {
        setProductError(
          data.message ||
            "Vous n'avez pas le droit d'ajouter un produit."
        );
        return;
      }

      if (response.status === 422) {
        if (data.errors) {
          const errors = Object.values(data.errors)
            .flat()
            .map((message) => String(message))
            .join(" ");

          setProductError(errors);
        } else {
          setProductError(
            data.message ||
              "Les données envoyées sont invalides."
          );
        }

        return;
      }

      if (!response.ok) {
        setProductError(
          data.message ||
            "Impossible d'ajouter le produit."
        );
        return;
      }

      setProductForm({
        name: "",
        description: "",
        price: "",
        stock: "",
      });

      setProductSuccess(
        "Produit ajouté à votre boutique avec succès."
      );

      await fetchShop();
    } catch (err) {
      console.error(
        "Erreur ajout produit :",
        err
      );

      setProductError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue."
      );
    } finally {
      setCreatingProduct(false);
    }
  };

  /**
   * =========================
   * CHARGEMENT
   * =========================
   */
  if (loading) {
    return (
      <main className="min-h-screen bg-page text-ink">
        <div className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-6">
          <AnimatedContainer>
            <div className="text-center">
              <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-line border-t-brand" />

              <p className="text-muted">
                Chargement de votre boutique...
              </p>
            </div>
          </AnimatedContainer>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-page text-ink">
      {/* =========================
          NAVIGATION
      ========================== */}
      <Navbar />

      {/* =========================
          CONTENU
      ========================== */}
      <div className="mx-auto max-w-7xl px-6 py-12">
        {/* HEADER */}
        <AnimatedContainer>
          <section className="relative mb-10 overflow-hidden rounded-xl border border-line bg-surface p-8 md:p-12">


            <div className="relative">

              <h1 className="text-4xl font-display font-semibold tracking-tight md:text-6xl">
                Ma{" "}
                boutique
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-muted md:text-lg">
                Gérez votre boutique, ajoutez vos produits et
                développez votre activité sur ShopX.
              </p>

              {shop && (
                <div className="mt-7 flex flex-wrap gap-3">
                  <div className="rounded-md border border-line bg-surface-2 px-5 py-3">
                    <span className="text-xs text-muted">
                      Produits
                    </span>

                    <p className="mt-1 text-xl font-bold">
                      {shop.products?.length || 0}
                    </p>
                  </div>

                  <div className="rounded-md border border-success/20 bg-success/10 px-5 py-3">
                    <span className="text-xs text-success/70">
                      Statut
                    </span>

                    <p className="mt-1 text-sm font-bold text-success">
                      ● Active
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </AnimatedContainer>

        {/* ERREUR */}
        {error && (
          <AnimatedContainer delay={0.1}>
            <p role="alert" className="notice mb-6">{error}</p>
          </AnimatedContainer>
        )}

        {/* SUCCÈS */}
        {success && (
          <AnimatedContainer delay={0.1}>
            <p className="notice notice-success mb-6">{success}</p>
          </AnimatedContainer>
        )}

        {/* =========================
            PAS DE BOUTIQUE
        ========================== */}
        {!shop ? (
          <AnimatedContainer delay={0.2}>
            <div className="mx-auto max-w-3xl rounded-xl border border-line bg-page p-8 md:p-10">
              <div className="mb-8">

                <div className="mb-2 text-sm font-bold uppercase tracking-widest text-brand">
                  Première étape
                </div>

                <h2 className="text-3xl font-bold">
                  Créer ma boutique
                </h2>

                <p className="mt-3 leading-7 text-muted">
                  Donnez un nom à votre boutique et présentez-la
                  à vos futurs clients.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-semibold text-ink-soft"
                  >
                    Nom de la boutique
                  </label>

                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                    placeholder="Ex : Japhet Shop"
                    required
                    className="w-full rounded-md border border-line bg-surface px-4 py-3.5 text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="mb-2 block text-sm font-semibold text-ink-soft"
                  >
                    Description
                  </label>

                  <textarea
                    id="description"
                    value={description}
                    onChange={(e) =>
                      setDescription(
                        e.target.value
                      )
                    }
                    placeholder="Présentez votre boutique..."
                    rows={5}
                    className="w-full resize-none rounded-md border border-line bg-surface px-4 py-3.5 text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/10"
                  />
                </div>

                <button
                  type="submit"
                  disabled={creating}
                  className="w-full rounded-md bg-brand px-6 py-4 font-bold transition disabled:cursor-not-allowed disabled:opacity-50 text-on-brand"
                >
                  {creating
                    ? "Création de la boutique..."
                    : "Créer ma boutique →"}
                </button>
              </form>
            </div>
          </AnimatedContainer>
        ) : (
          <div className="space-y-8">
            {/* =========================
                INFOS BOUTIQUE
            ========================== */}
            <AnimatedContainer delay={0.2}>
              <div className="relative overflow-hidden rounded-xl border border-line bg-page p-8">

                <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-5">

                    <div>
                      <div className="mb-2 flex flex-wrap items-center gap-3">
                        <span className="rounded-full border border-success/20 bg-success/10 px-3 py-1 text-xs font-semibold text-success">
                          ● Active
                        </span>

                        <span className="text-xs text-muted">
                          Boutique #{shop.id}
                        </span>
                      </div>

                      <h2 className="text-3xl font-display font-semibold">
                        {shop.name}
                      </h2>

                      <p className="mt-2 max-w-xl text-muted">
                        {shop.description ||
                          "Aucune description pour cette boutique."}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/Boutique/${shop.id}`}
                    className="rounded-md border border-brand/30 bg-brand/10 px-5 py-3 text-center font-semibold text-brand transition hover:bg-brand/20"
                  >
                    Voir ma boutique →
                  </Link>
                </div>
              </div>
            </AnimatedContainer>

            {/* =========================
                AJOUT PRODUIT
            ========================== */}
            <AnimatedContainer delay={0.3}>
              <div className="rounded-xl border border-line bg-page p-8">
                <div className="mb-8">
                  <div className="mb-3 text-sm font-bold uppercase tracking-widest text-brand">
                    Gestion des produits
                  </div>

                  <h2 className="text-3xl font-bold">
                    Ajouter un produit
                  </h2>

                  <p className="mt-2 text-muted">
                    Ajoutez un nouveau produit à votre boutique.
                  </p>
                </div>

                {productError && (
                  <p role="alert" className="notice mb-6">{productError}</p>
                )}

                {productSuccess && (
                  <p className="notice notice-success mb-6">{productSuccess}</p>
                )}

                <form
                  onSubmit={handleProductSubmit}
                  className="grid gap-6 md:grid-cols-2"
                >
                  {/* NOM */}
                  <div>
                    <label
                      htmlFor="product-name"
                      className="mb-2 block text-sm font-semibold text-ink-soft"
                    >
                      Nom du produit
                    </label>

                    <input
                      id="product-name"
                      name="name"
                      type="text"
                      value={productForm.name}
                      onChange={handleProductChange}
                      placeholder="Ex : iPhone 15 Pro"
                      required
                      className="w-full rounded-md border border-line bg-surface px-4 py-3.5 text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/10"
                    />
                  </div>

                  {/* PRIX */}
                  <div>
                    <label
                      htmlFor="product-price"
                      className="mb-2 block text-sm font-semibold text-ink-soft"
                    >
                      Prix
                    </label>

                    <div className="relative">
                      <input
                        id="product-price"
                        name="price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={productForm.price}
                        onChange={handleProductChange}
                        placeholder="250000"
                        required
                        className="w-full rounded-md border border-line bg-surface px-4 py-3.5 pr-20 text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/10"
                      />

                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted">
                        FCFA
                      </span>
                    </div>
                  </div>

                  {/* STOCK */}
                  <div>
                    <label
                      htmlFor="product-stock"
                      className="mb-2 block text-sm font-semibold text-ink-soft"
                    >
                      Stock disponible
                    </label>

                    <input
                      id="product-stock"
                      name="stock"
                      type="number"
                      min="0"
                      value={productForm.stock}
                      onChange={handleProductChange}
                      placeholder="10"
                      required
                      className="w-full rounded-md border border-line bg-surface px-4 py-3.5 text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/10"
                    />
                  </div>

                  {/* DESCRIPTION */}
                  <div className="md:col-span-2">
                    <label
                      htmlFor="product-description"
                      className="mb-2 block text-sm font-semibold text-ink-soft"
                    >
                      Description
                    </label>

                    <textarea
                      id="product-description"
                      name="description"
                      rows={4}
                      value={
                        productForm.description
                      }
                      onChange={handleProductChange}
                      placeholder="Décrivez votre produit..."
                      className="w-full resize-none rounded-md border border-line bg-surface px-4 py-3.5 text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/10"
                    />
                  </div>

                  {/* BOUTON */}
                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      disabled={creatingProduct}
                      className="w-full rounded-md bg-brand px-6 py-4 font-bold transition disabled:cursor-not-allowed disabled:opacity-50 text-on-brand"
                    >
                      {creatingProduct
                        ? "Ajout du produit..."
                        : "Ajouter le produit →"}
                    </button>
                  </div>
                </form>
              </div>
            </AnimatedContainer>

            {/* =========================
                MES PRODUITS
            ========================== */}
            <AnimatedContainer delay={0.4}>
              <div className="rounded-xl border border-line bg-page p-8">
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-sm font-bold uppercase tracking-widest text-brand">
                      Catalogue vendeur
                    </div>

                    <h2 className="mt-1 text-3xl font-bold">
                      Mes produits
                    </h2>

                    <p className="mt-2 text-muted">
                      Les produits actuellement présents dans votre boutique.
                    </p>
                  </div>

                  <div className="flex h-14 min-w-14 items-center justify-center rounded-lg border border-brand/20 bg-brand/10 px-4 text-lg font-bold text-brand">
                    {shop.products?.length || 0}
                  </div>
                </div>

                {!shop.products ||
                shop.products.length === 0 ? (
                  <div className="rounded-lg border border-line bg-surface-2 p-10 text-center">

                    <h3 className="text-xl font-bold">
                      Aucun produit
                    </h3>

                    <p className="mt-2 text-muted">
                      Commencez par ajouter votre premier produit.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {shop.products.map(
                      (product, index) => (
                        <AnimatedContainer
                          key={product.id}
                          delay={
                            0.45 + index * 0.08
                          }
                        >
                          <div className="group relative overflow-hidden rounded-lg border border-line bg-surface p-6 transition duration-300 hover:border-brand/40">

                            <div className="relative">
                              <div className="mb-5 flex items-start justify-between">

                                <span
                                  className={
                                    product.stock > 0
                                      ? "rounded-full border border-success/20 bg-success/10 px-3 py-1 text-xs font-semibold text-success"
                                      : "rounded-full border border-danger/20 bg-danger/10 px-3 py-1 text-xs font-semibold text-danger"
                                  }
                                >
                                  {product.stock > 0
                                    ? "En stock"
                                    : "Rupture"}
                                </span>
                              </div>

                              <h3 className="text-xl font-bold transition group-hover:text-brand">
                                {product.name}
                              </h3>

                              <p className="mt-2 min-h-[48px] text-sm leading-6 text-muted">
                                {product.description ||
                                  "Aucune description disponible."}
                              </p>

                              <div className="mt-6 grid grid-cols-2 gap-3">
                                <div className="rounded-md border border-line bg-surface p-4">
                                  <p className="text-xs text-muted">
                                    Prix
                                  </p>

                                  <p className="mt-1 font-bold text-brand">
                                    {Number(
                                      product.price
                                    ).toLocaleString(
                                      "fr-FR"
                                    )}{" "}
                                    FCFA
                                  </p>
                                </div>

                                <div className="rounded-md border border-line bg-surface p-4">
                                  <p className="text-xs text-muted">
                                    Stock
                                  </p>

                                  <p
                                    className={
                                      product.stock >
                                      0
                                        ? "mt-1 font-bold text-success"
                                        : "mt-1 font-bold text-danger"
                                    }
                                  >
                                    {product.stock}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </AnimatedContainer>
                      )
                    )}
                  </div>
                )}
              </div>
            </AnimatedContainer>
          </div>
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

          <div className="flex flex-wrap gap-5">
            <Link
              href="/Produits"
              className="transition hover:text-brand"
            >
              Catalogue
            </Link>

            <Link
              href="/Boutique"
              className="transition hover:text-brand"
            >
              Boutiques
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