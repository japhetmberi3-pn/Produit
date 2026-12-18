"use client";
import { API_URL } from "@/lib/config";

import { useEffect, useState } from "react";
import Link from "next/link";
import AnimatedContainer from "@/app/components/AnimatedContainer";

import Navbar from "@/app/components/Navbar";
interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: number;
  stock: number;
}

interface CartItem {
  id: number;
  cart_id: number;
  product_id: number;
  quantity: number;
  product: Product;
}

interface CartResponse {
  cart: {
    id: number;
    user_id: number;
  };
  items: CartItem[];
}

interface ApiResponse {
  message?: string;
  item?: CartItem;
  order?: {
    id: number;
    user_id: number;
    status: string;
    order_type?: string;
    items?: unknown[];
  };
  errors?: Record<string, string[]>;
}

interface PaymentMethod {
  code: string;
  name: string;
  description: string | null;
}

interface DeliveryForm {
  recipient_name: string;
  phone: string;
  city: string;
  neighborhood: string;
  address: string;
  address_details: string;
  latitude: string;
  longitude: string;
  delivery_note: string;
  delivery_date: string;
  delivery_time: string;
}

export default function PanierPage() {

  const [items, setItems] = useState<CartItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);

  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [updatingItem, setUpdatingItem] =
    useState<number | null>(null);
  const [removingItem, setRemovingItem] =
    useState<number | null>(null);

  const [showDeliveryForm, setShowDeliveryForm] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Modes de paiement activés par l'admin
  const [paymentMethods, setPaymentMethods] =
    useState<PaymentMethod[]>([]);
  const [paymentMethod, setPaymentMethod] =
    useState("");

  const [delivery, setDelivery] =
    useState<DeliveryForm>({
      recipient_name: "",
      phone: "",
      city: "",
      neighborhood: "",
      address: "",
      address_details: "",
      latitude: "",
      longitude: "",
      delivery_note: "",
      delivery_date: "",
      delivery_time: "",
    });


  // =========================
  // RÉCUPÉRER LE PANIER
  // =========================

  const fetchCart = async () => {
    try {
      setLoading(true);
      setError("");

      const token =
        localStorage.getItem("token");

      if (!token) {
        setError("Vous devez être connecté.");
        return;
      }

      const response = await fetch(
        `${API_URL}/cart`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const text = await response.text();

      let data: CartResponse | ApiResponse = {};

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error(
          "Un problème est survenu. Réessayez dans un instant."
        );
      }

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
        return;
      }

      if (!response.ok) {
        const errorData =
          data as ApiResponse;

        throw new Error(
          errorData.message ||
            "Impossible de récupérer le panier."
        );
      }

      const cartData =
        data as CartResponse;

      setItems(
        Array.isArray(cartData.items)
          ? cartData.items
          : []
      );
    } catch (err) {
      console.error(
        "Erreur panier :",
        err
      );

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "Une erreur est survenue."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // CHARGEMENT INITIAL
  // =========================

  useEffect(() => {
    fetchCart();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch(`${API_URL}/payment-methods`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) =>
        response.ok ? response.json() : []
      )
      .then((methods: PaymentMethod[]) => {
        setPaymentMethods(methods);
        // Premier mode présélectionné
        setPaymentMethod(
          (current) => current || methods[0]?.code || ""
        );
      })
      // Sans liste, le serveur applique le mode par défaut.
      .catch(() => setPaymentMethods([]));
  }, []);

  // =========================
  // SÉLECTION
  // =========================

  const toggleSelection = (
    itemId: number
  ) => {
    setError("");
    setSuccess("");

    setSelectedItems((previous) => {
      if (previous.includes(itemId)) {
        return previous.filter(
          (id) => id !== itemId
        );
      }

      return [...previous, itemId];
    });
  };

  // =========================
  // SÉLECTIONNER TOUS
  // =========================

  const toggleSelectAll = () => {
    setError("");
    setSuccess("");

    if (
      selectedItems.length ===
        items.length &&
      items.length > 0
    ) {
      setSelectedItems([]);
    } else {
      setSelectedItems(
        items.map((item) => item.id)
      );
    }
  };

  // =========================
  // MODIFIER QUANTITÉ
  // =========================

  const updateQuantity = async (
    item: CartItem,
    newQuantity: number
  ) => {
    if (newQuantity === 0) {
      await removeItem(item.id);
      return;
    }

    if (newQuantity < 0) {
      return;
    }

    if (
      newQuantity >
      item.product.stock
    ) {
      setError(
        `Stock insuffisant. Il reste seulement ${item.product.stock} produit(s).`
      );
      return;
    }

    try {
      setUpdatingItem(item.id);
      setError("");
      setSuccess("");

      const token =
        localStorage.getItem("token");

      if (!token) {
        setError(
          "Vous devez être connecté."
        );
        return;
      }

      const response = await fetch(
        `${API_URL}/cart/items/${item.id}`,
        {
          method: "PATCH",
          headers: {
            Accept: "application/json",
            "Content-Type":
              "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            quantity: newQuantity,
          }),
        }
      );

      const text = await response.text();

      let data: ApiResponse = {};

      try {
        data = text
          ? JSON.parse(text)
          : {};
      } catch {
        throw new Error(
          "Un problème est survenu. Réessayez dans un instant."
        );
      }

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Impossible de modifier la quantité."
        );
      }

      if (!data.item) {
        throw new Error(
          "La quantité n'a pas pu être mise à jour."
        );
      }

      setItems((previous) =>
        previous.map(
          (currentItem) =>
            currentItem.id === item.id
              ? {
                  ...currentItem,
                  quantity:
                    data.item!.quantity,
                }
              : currentItem
        )
      );
    } catch (err) {
      console.error(
        "Erreur quantité :",
        err
      );

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "Une erreur est survenue."
        );
      }
    } finally {
      setUpdatingItem(null);
    }
  };

  // =========================
  // SUPPRIMER ARTICLE
  // =========================

  const removeItem = async (
    itemId: number
  ) => {
    try {
      setRemovingItem(itemId);
      setError("");
      setSuccess("");

      const token =
        localStorage.getItem("token");

      if (!token) {
        setError(
          "Vous devez être connecté."
        );
        return;
      }

      const response = await fetch(
        `${API_URL}/cart/items/${itemId}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const text = await response.text();

      let data: ApiResponse = {};

      try {
        data = text
          ? JSON.parse(text)
          : {};
      } catch {
        throw new Error(
          "Un problème est survenu. Réessayez dans un instant."
        );
      }

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Impossible de supprimer l'article."
        );
      }

      setItems((previous) =>
        previous.filter(
          (item) => item.id !== itemId
        )
      );

      setSelectedItems((previous) =>
        previous.filter(
          (id) => id !== itemId
        )
      );

      setSuccess(
        "Article supprimé du panier."
      );
    } catch (err) {
      console.error(
        "Erreur suppression :",
        err
      );

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "Une erreur est survenue."
        );
      }
    } finally {
      setRemovingItem(null);
      setUpdatingItem(null);
    }
  };

  // =========================
  // ARTICLES SÉLECTIONNÉS
  // =========================

  const selectedCartItems =
    items.filter((item) =>
      selectedItems.includes(item.id)
    );

  const itemsToBuy =
    selectedCartItems.length > 0
      ? selectedCartItems
      : items;

  // =========================
  // TOTAL
  // =========================

  const total = itemsToBuy.reduce(
    (sum, item) =>
      sum +
      Number(item.product.price) *
        item.quantity,
    0
  );

  // =========================
  // POSITION GPS
  // =========================

  const getCurrentLocation = () => {
    setError("");

    if (!navigator.geolocation) {
      setError(
        "La géolocalisation n'est pas disponible sur votre navigateur."
      );
      return;
    }

    const onSuccess = (position: GeolocationPosition) => {
      setDelivery((previous) => ({
        ...previous,
        latitude:
          position.coords.latitude.toString(),
        longitude:
          position.coords.longitude.toString(),
      }));

      setError("");
      setSuccess(
        "Position GPS récupérée avec succès."
      );
    };

    const onFinalError = (
      geoError: GeolocationPositionError
    ) => {
      // GeolocationPositionError s'affiche "{}" dans la console :
      // on journalise explicitement le code et le message.
      console.warn(
        `Géolocalisation impossible (code ${geoError.code}) : ${geoError.message}`
      );

      const reason =
        geoError.code === geoError.PERMISSION_DENIED
          ? "Vous avez refusé l'accès à votre position. Autorisez-la dans les paramètres du site (icône à gauche de l'adresse)."
          : geoError.code === geoError.TIMEOUT
          ? "La récupération de votre position a pris trop de temps."
          : "Votre position n'est pas disponible sur cet appareil.";

      setError(
        `${reason} La position GPS est facultative : vous pouvez commander avec l'adresse seule.`
      );
    };

    // 1er essai : haute précision (GPS). En cas d'échec
    // autre qu'un refus, 2e essai en précision normale (Wi-Fi / IP).
    navigator.geolocation.getCurrentPosition(
      onSuccess,
      (geoError) => {
        if (
          geoError.code === geoError.PERMISSION_DENIED
        ) {
          onFinalError(geoError);
          return;
        }

        navigator.geolocation.getCurrentPosition(
          onSuccess,
          onFinalError,
          {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 300000,
          }
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // =========================
  // MODIFIER LIVRAISON
  // =========================

  const handleDeliveryChange = (
    field: keyof DeliveryForm,
    value: string
  ) => {
    setDelivery((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
    setSuccess("");
  };

  // =========================
  // ACHAT IMMÉDIAT
  // =========================

  const buyNow = async () => {
    const productsToBuy =
      selectedCartItems.length > 0
        ? selectedCartItems
        : items;

    if (productsToBuy.length === 0) {
      setError(
        "Votre panier est vide."
      );
      return;
    }

    const stockProblem =
      productsToBuy.find(
        (item) =>
          item.quantity >
          item.product.stock
      );

    if (stockProblem) {
      setError(
        `Stock insuffisant pour "${stockProblem.product.name}".`
      );
      return;
    }

    try {
      setBuying(true);
      setError("");
      setSuccess("");

      const token =
        localStorage.getItem("token");

      if (!token) {
        setError(
          "Vous devez être connecté."
        );
        return;
      }

      const orderItems =
        productsToBuy.map(
          (item) => ({
            product_id:
              item.product_id,
            quantity:
              item.quantity,
          })
        );

      const response = await fetch(
        `${API_URL}/orders`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type":
              "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            order_type: "purchase",
            items: orderItems,
            payment_method:
              paymentMethod || null,
          }),
        }
      );

      const text =
        await response.text();

      let data: ApiResponse = {};

      try {
        data = text
          ? JSON.parse(text)
          : {};
      } catch {
        throw new Error(
          "Un problème est survenu. Réessayez dans un instant."
        );
      }

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
        return;
      }

      if (
        response.status === 422 &&
        data.errors
      ) {
        const validationErrors =
          Object.values(data.errors)
            .flat()
            .join(" ");

        throw new Error(
          validationErrors ||
            "Les données envoyées sont invalides."
        );
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Impossible d'effectuer l'achat."
        );
      }

      if (!data.order) {
        throw new Error(
          "Votre commande n'a pas pu être enregistrée. Réessayez."
        );
      }

      setSelectedItems([]);

      setSuccess(
        `Achat effectué avec succès ! Commande #${data.order.id}.`
      );

      await fetchCart();
    } catch (err) {
      console.error(
        "Erreur achat immédiat :",
        err
      );

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "Une erreur est survenue pendant l'achat."
        );
      }
    } finally {
      setBuying(false);
    }
  };

  // =========================
  // OUVRIR LIVRAISON
  // =========================

  const openDeliveryForm = () => {
    if (itemsToBuy.length === 0) {
      setError(
        "Votre panier est vide."
      );
      return;
    }

    setError("");
    setSuccess("");
    setShowDeliveryForm(true);

    if (
      !delivery.latitude ||
      !delivery.longitude
    ) {
      getCurrentLocation();
    }
  };

  // =========================
  // COMMANDE AVEC LIVRAISON
  // =========================

  const orderWithDelivery =
    async () => {
      const productsToBuy =
        selectedCartItems.length > 0
          ? selectedCartItems
          : items;

      if (productsToBuy.length === 0) {
        setError(
          "Votre panier est vide."
        );
        return;
      }

      const stockProblem =
        productsToBuy.find(
          (item) =>
            item.quantity >
            item.product.stock
        );

      if (stockProblem) {
        setError(
          `Stock insuffisant pour "${stockProblem.product.name}".`
        );
        return;
      }

      try {
        setBuying(true);
        setError("");
        setSuccess("");

        const token =
          localStorage.getItem(
            "token"
          );

        if (!token) {
          setError(
            "Vous devez être connecté."
          );
          return;
        }

        const requiredFields: Array<
          keyof DeliveryForm
        > = [
          "recipient_name",
          "phone",
          "city",
          "neighborhood",
          "address",
          "delivery_date",
          "delivery_time",
        ];

        const missingField =
          requiredFields.find(
            (field) =>
              !delivery[field].trim()
          );

        if (missingField) {
          setError(
            "Veuillez remplir toutes les informations de livraison obligatoires."
          );
          return;
        }

        const orderItems =
          productsToBuy.map(
            (item) => ({
              product_id:
                item.product_id,
              quantity:
                item.quantity,
            })
          );

        const response = await fetch(
          `${API_URL}/orders`,
          {
            method: "POST",
            headers: {
              Accept:
                "application/json",
              "Content-Type":
                "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              order_type: "delivery",
              items: orderItems,
              payment_method:
                paymentMethod || null,

              recipient_name:
                delivery.recipient_name,

              phone: delivery.phone,

              city: delivery.city,

              neighborhood:
                delivery.neighborhood,

              address:
                delivery.address,

              address_details:
                delivery.address_details ||
                null,

              // Position GPS facultative
              latitude: delivery.latitude
                ? Number(delivery.latitude)
                : null,

              longitude: delivery.longitude
                ? Number(delivery.longitude)
                : null,

              delivery_note:
                delivery.delivery_note ||
                null,

              delivery_date:
                delivery.delivery_date,

              delivery_time:
                delivery.delivery_time,
            }),
          }
        );

        const text =
          await response.text();

        let data: ApiResponse = {};

        try {
          data = text
            ? JSON.parse(text)
            : {};
        } catch {
          throw new Error(
            "Un problème est survenu. Réessayez dans un instant."
          );
        }

        if (response.status === 401) {
          localStorage.removeItem(
            "token"
          );
          localStorage.removeItem(
            "user"
          );
          window.location.href = "/";
          return;
        }

        if (
          response.status === 422 &&
          data.errors
        ) {
          const validationErrors =
            Object.values(
              data.errors
            )
              .flat()
              .join(" ");

          throw new Error(
            validationErrors ||
              "Les informations de livraison sont invalides."
          );
        }

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Impossible de créer la commande."
          );
        }

        if (!data.order) {
          throw new Error(
            "Votre commande n'a pas pu être enregistrée. Réessayez."
          );
        }

        setSelectedItems([]);
        setShowDeliveryForm(false);

        setDelivery({
          recipient_name: "",
          phone: "",
          city: "",
          neighborhood: "",
          address: "",
          address_details: "",
          latitude: "",
          longitude: "",
          delivery_note: "",
          delivery_date: "",
          delivery_time: "",
        });

        setSuccess(
          `Commande avec livraison créée avec succès ! Commande #${data.order.id}.`
        );

        await fetchCart();
      } catch (err) {
        console.error(
          "Erreur commande livraison :",
          err
        );

        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError(
            "Une erreur est survenue pendant la commande."
          );
        }
      } finally {
        setBuying(false);
      }
    };

  // =========================
  // CHARGEMENT
  // =========================

  if (loading) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-page text-ink">


        <AnimatedContainer>
          <div className="relative text-center">

            <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-2 border-line border-t-brand border-r-brand " />

            <p className="text-sm text-muted">
              Chargement du panier...
            </p>

          </div>
        </AnimatedContainer>

      </main>
    );
  }

  // =========================
  // AFFICHAGE
  // =========================

  return (
    <main className="min-h-screen bg-page text-ink">


      {/* NAVIGATION */}

      <Navbar />

      {/* CONTENU */}

      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">

        {/* TITRE */}

        <AnimatedContainer>

          <section className="relative mb-8 overflow-hidden rounded-xl border border-line bg-surface p-7 md:p-9">


            <div className="relative">


              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">

                <div>

                  <h1 className="text-4xl font-display font-semibold tracking-tight md:text-5xl">

                    Mon{" "}

                    panier

                  </h1>

                  <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
                    Vérifiez vos articles,
                    ajustez les quantités et
                    choisissez votre mode
                    d'achat.
                  </p>

                </div>

                <div className="rounded-lg border border-brand/15 bg-brand/[0.04] px-5 py-4">

                  <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                    Articles
                  </p>

                  <p className="mt-1 text-2xl font-display font-semibold text-brand">
                    {items.length}
                  </p>

                </div>

              </div>

            </div>

          </section>

        </AnimatedContainer>

        {/* ERREUR */}

        {error && (
          <AnimatedContainer delay={0.1}>

            <div role="alert" className="notice mb-6">
              {error}
            </div>

          </AnimatedContainer>
        )}

        {/* SUCCÈS */}

        {success && (
          <AnimatedContainer delay={0.1}>

            <div className="mb-6 rounded-lg border border-success/20 bg-success/[0.06] p-4 text-sm text-success">
              {success}
            </div>

          </AnimatedContainer>
        )}

        {/* PANIER VIDE */}

        {items.length === 0 ? (

          <AnimatedContainer delay={0.2}>

            <div className="rounded-xl border border-line bg-surface p-14 text-center">


              <h2 className="text-2xl font-display font-semibold">
                Votre panier est vide
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
                Découvrez notre catalogue et
                ajoutez vos produits préférés à
                votre panier.
              </p>

              <Link
                href="/Produits"
                className="mt-7 inline-flex rounded-md bg-brand px-7 py-3.5 text-sm font-bold text-on-brand transition"
              >
                Voir les produits
              </Link>

            </div>

          </AnimatedContainer>

        ) : (

          <div className="space-y-5">

            {/* SÉLECTION */}

            <AnimatedContainer delay={0.15}>

              <div className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">

                <div className="flex items-center gap-3">


                  <div>

                    <p className="text-sm font-bold">
                      Sélection des articles
                    </p>

                    <p className="text-xs text-muted">
                      {selectedItems.length >
                      0
                        ? `${selectedItems.length} article(s) sélectionné(s)`
                        : "Tous les articles seront achetés"}
                    </p>

                  </div>

                </div>

                <button
                  type="button"
                  onClick={toggleSelectAll}
                  disabled={buying}
                  className="rounded-md border border-brand/20 bg-brand/[0.04] px-4 py-2.5 text-xs font-bold text-brand transition hover:border-brand/40 hover:bg-brand/[0.08] disabled:opacity-40"
                >
                  {selectedItems.length ===
                    items.length
                    ? "Tout désélectionner"
                    : "Tout sélectionner"}
                </button>

              </div>

            </AnimatedContainer>

            {/* ARTICLES */}

            {items.map((item, index) => {

              const isSelected =
                selectedItems.includes(
                  item.id
                );

              const isUpdating =
                updatingItem === item.id;

              const isRemoving =
                removingItem === item.id;

              const itemTotal =
                Number(
                  item.product.price
                ) * item.quantity;

              return (
                <AnimatedContainer
                  key={item.id}
                  delay={
                    0.2 +
                    index * 0.07
                  }
                >

                  <article
                    className={`group relative overflow-hidden rounded-xl border bg-surface transition duration-300 ${
                      isSelected
                        ? "border-brand/40 "
                        : "border-line hover:border-brand/20"
                    }`}
                  >

                    <div
                      className={`absolute left-0 right-0 top-0 h-px bg-brand transition ${
                        isSelected
                          ? "opacity-100"
                          : "opacity-30 group-hover:opacity-80"
                      }`}
                    />


                    <div className="relative flex flex-col gap-5 p-5 md:flex-row md:items-center md:p-6">

                      <div className="flex items-center">

                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() =>
                            toggleSelection(
                              item.id
                            )
                          }
                          disabled={
                            buying ||
                            isRemoving
                          }
                          className="h-5 w-5 cursor-pointer appearance-none rounded-md border border-ink/20 bg-page transition checked:border-brand checked:bg-brand  disabled:cursor-not-allowed disabled:opacity-40"
                        />

                      </div>

                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-brand/15 bg-brand/10 text-2xl text-brand">
                        ◈
                      </div>

                      <div className="min-w-0 flex-1">

                        <h2 className="truncate text-xl font-bold">
                          {item.product.name}
                        </h2>

                        {item.product
                          .description && (
                          <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted">
                            {
                              item.product
                                .description
                            }
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap items-center gap-3">

                          <span className="text-sm font-bold text-brand">
                            {Number(
                              item.product.price
                            ).toLocaleString(
                              "fr-FR"
                            )}{" "}
                            <span className="text-brand">
                              FCFA
                            </span>
                          </span>

                          <span className="h-1 w-1 rounded-full bg-surface-2" />

                          <span className="text-xs text-muted">
                            Stock :{" "}
                            <span className="text-success">
                              {
                                item.product
                                  .stock
                              }
                            </span>
                          </span>

                        </div>

                      </div>

                      {/* QUANTITÉ */}

                      <div className="flex items-center rounded-md border border-line bg-surface-2 p-1">

                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item,
                              item.quantity -
                                1
                            )
                          }
                          disabled={
                            isUpdating ||
                            buying ||
                            isRemoving
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-lg text-muted transition hover:bg-brand/10 hover:text-brand disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          −
                        </button>

                        <span className="flex w-10 justify-center text-sm font-bold text-ink">
                          {isUpdating ||
                          isRemoving
                            ? "..."
                            : item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item,
                              item.quantity +
                                1
                            )
                          }
                          disabled={
                            item.quantity >=
                              item.product
                                .stock ||
                            isUpdating ||
                            buying ||
                            isRemoving
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-lg text-muted transition hover:bg-brand/10 hover:text-brand disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          +
                        </button>

                      </div>

                      {/* SOUS-TOTAL */}

                      <div className="w-full md:w-36 md:text-right">

                        <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                          Sous-total
                        </p>

                        <p className="mt-1 text-lg font-bold text-ink">
                          {itemTotal.toLocaleString(
                            "fr-FR"
                          )}{" "}
                          <span className="text-xs font-bold text-brand">
                            FCFA
                          </span>
                        </p>

                      </div>

                      {/* SUPPRIMER */}

                      <button
                        type="button"
                        onClick={() =>
                          removeItem(item.id)
                        }
                        disabled={
                          isRemoving ||
                          buying ||
                          isUpdating
                        }
                        className="rounded-md border border-danger/10 bg-danger/[0.03] px-3 py-2 text-sm text-danger transition hover:border-danger/30 hover:bg-danger/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {isRemoving
                          ? "Suppression..."
                          : ""}
                      </button>

                    </div>

                  </article>

                </AnimatedContainer>
              );
            })}

            {/* RÉSUMÉ */}

            <AnimatedContainer
              delay={
                0.2 +
                items.length * 0.07
              }
            >

              <section className="relative mt-8 overflow-hidden rounded-xl border border-line bg-surface p-6 md:p-8">


                <div className="relative">

                  <div className="mb-7 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">

                    <div>

                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                        RÉCAPITULATIF
                      </p>

                      <p className="mt-2 text-sm text-muted">
                        {selectedCartItems.length >
                        0
                          ? `${selectedCartItems.length} article(s) sélectionné(s)`
                          : "Tout le panier sera acheté"}
                      </p>

                    </div>

                    <div className="sm:text-right">

                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                        Total
                      </p>

                      <p className="mt-1 text-3xl font-display font-semibold text-brand">
                        {total.toLocaleString(
                          "fr-FR"
                        )}{" "}
                        <span className="text-sm text-brand">
                          FCFA
                        </span>
                      </p>

                    </div>

                  </div>

                  {/* MODE DE PAIEMENT */}

                  {paymentMethods.length > 0 && (
                    <fieldset className="mb-6">
                      <legend className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-muted">
                        MODE DE PAIEMENT
                      </legend>

                      <div className="grid gap-3 md:grid-cols-2">
                        {paymentMethods.map((method) => {
                          const checked =
                            paymentMethod === method.code;

                          return (
                            <label
                              key={method.code}
                              className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                                checked
                                  ? "border-brand/50 bg-brand/[0.06]"
                                  : "border-line hover:border-brand/30"
                              }`}
                            >
                              <input
                                type="radio"
                                name="payment_method"
                                value={method.code}
                                checked={checked}
                                onChange={() =>
                                  setPaymentMethod(method.code)
                                }
                                disabled={buying}
                                className="mt-1 accent-[var(--brand)]"
                              />

                              <span>
                                <span className="block text-sm font-bold">
                                  {method.name}
                                </span>
                                {method.description && (
                                  <span className="mt-1 block text-xs leading-5 text-muted">
                                    {method.description}
                                  </span>
                                )}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  )}

                  {/* DEUX OPTIONS */}

                  <div className="grid gap-4 md:grid-cols-2">

                    {/* ACHAT IMMÉDIAT */}

                    <button
                      type="button"
                      onClick={
                        buyNow
                      }
                      disabled={
                        items.length ===
                          0 ||
                        buying
                      }
                      className="group relative overflow-hidden rounded-lg border border-brand/25 bg-brand/[0.07] p-5 text-left transition hover:border-brand/50 hover:bg-brand/[0.12] disabled:cursor-not-allowed disabled:opacity-40"
                    >


                      <p className="text-lg font-bold">
                        Acheter maintenant
                      </p>

                      <p className="mt-2 text-xs leading-5 text-muted">
                        Achetez immédiatement sans
                        renseigner d'informations de
                        livraison.
                      </p>

                      <div className="mt-5 text-sm font-bold text-brand">
                        {buying
                          ? "Traitement..."
                          : "Acheter →"}
                      </div>

                    </button>

                    {/* LIVRAISON */}

                    <button
                      type="button"
                      onClick={
                        openDeliveryForm
                      }
                      disabled={
                        items.length ===
                          0 ||
                        buying
                      }
                      className="group relative overflow-hidden rounded-lg border border-brand/20 bg-brand/[0.04] p-5 text-left transition hover:border-brand/50 hover:bg-brand/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
                    >


                      <p className="text-lg font-bold">
                        Commander avec livraison
                      </p>

                      <p className="mt-2 text-xs leading-5 text-muted">
                        Renseignez votre adresse et
                        choisissez la date et l'heure
                        de livraison.
                      </p>

                      <div className="mt-5 text-sm font-bold text-brand">
                        Commander →
                      </div>

                    </button>

                  </div>

                </div>

              </section>

            </AnimatedContainer>

            {/* FORMULAIRE LIVRAISON */}

            {showDeliveryForm && (
              <AnimatedContainer delay={0.1}>

                <section className="relative overflow-hidden rounded-xl border border-brand/15 bg-surface p-6 md:p-8">


                  <div className="relative">

                    {/* TITRE */}

                    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                      <div>

                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                          LIVRAISON
                        </p>

                        <h2 className="mt-2 text-2xl font-display font-semibold">
                          Informations de livraison
                        </h2>

                        <p className="mt-2 text-sm text-muted">
                          Ces informations sont
                          obligatoires pour une commande
                          avec livraison.
                        </p>

                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setShowDeliveryForm(
                            false
                          )
                        }
                        disabled={buying}
                        className="rounded-md border border-line bg-surface px-4 py-2 text-xs font-bold text-muted transition hover:border-danger/30 hover:text-danger"
                      >
                        Annuler
                      </button>

                    </div>

                    {/* FORMULAIRE */}

                    <div className="grid gap-6 md:grid-cols-2">

                      {/* DESTINATAIRE */}

                      <div>

                        <label className="mb-2 block text-xs font-bold text-ink-soft">
                          Nom du destinataire *
                        </label>

                        <input
                          type="text"
                          value={
                            delivery.recipient_name
                          }
                          onChange={(event) =>
                            handleDeliveryChange(
                              "recipient_name",
                              event.target.value
                            )
                          }
                          placeholder="Ex. Japhet Mberi"
                          disabled={buying}
                          className="w-full rounded-md border border-line bg-surface-2 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand/50 focus:bg-brand/[0.03]"
                        />

                      </div>

                      {/* TÉLÉPHONE */}

                      <div>

                        <label className="mb-2 block text-xs font-bold text-ink-soft">
                          Téléphone *
                        </label>

                        <input
                          type="tel"
                          value={
                            delivery.phone
                          }
                          onChange={(event) =>
                            handleDeliveryChange(
                              "phone",
                              event.target.value
                            )
                          }
                          placeholder="Ex. 06 000 00 00"
                          disabled={buying}
                          className="w-full rounded-md border border-line bg-surface-2 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand/50 focus:bg-brand/[0.03]"
                        />

                      </div>

                      {/* VILLE */}

                      <div>

                        <label className="mb-2 block text-xs font-bold text-ink-soft">
                          Ville *
                        </label>

                        <input
                          type="text"
                          value={
                            delivery.city
                          }
                          onChange={(event) =>
                            handleDeliveryChange(
                              "city",
                              event.target.value
                            )
                          }
                          placeholder="Ex. Pointe-Noire"
                          disabled={buying}
                          className="w-full rounded-md border border-line bg-surface-2 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand/50 focus:bg-brand/[0.03]"
                        />

                      </div>

                      {/* QUARTIER */}

                      <div>

                        <label className="mb-2 block text-xs font-bold text-ink-soft">
                          Quartier *
                        </label>

                        <input
                          type="text"
                          value={
                            delivery.neighborhood
                          }
                          onChange={(event) =>
                            handleDeliveryChange(
                              "neighborhood",
                              event.target.value
                            )
                          }
                          placeholder="Ex. Centre-ville"
                          disabled={buying}
                          className="w-full rounded-md border border-line bg-surface-2 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand/50 focus:bg-brand/[0.03]"
                        />

                      </div>

                      {/* ADRESSE */}

                      <div className="md:col-span-2">

                        <label className="mb-2 block text-xs font-bold text-ink-soft">
                          Adresse *
                        </label>

                        <input
                          type="text"
                          value={
                            delivery.address
                          }
                          onChange={(event) =>
                            handleDeliveryChange(
                              "address",
                              event.target.value
                            )
                          }
                          placeholder="Ex. Avenue Charles de Gaulle, maison 25"
                          disabled={buying}
                          className="w-full rounded-md border border-line bg-surface-2 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand/50 focus:bg-brand/[0.03]"
                        />

                      </div>

                      {/* DÉTAILS */}

                      <div className="md:col-span-2">

                        <label className="mb-2 block text-xs font-bold text-ink-soft">
                          Détails supplémentaires
                        </label>

                        <textarea
                          value={
                            delivery.address_details
                          }
                          onChange={(event) =>
                            handleDeliveryChange(
                              "address_details",
                              event.target.value
                            )
                          }
                          placeholder="Appartement, étage, repère..."
                          disabled={buying}
                          rows={3}
                          className="w-full resize-none rounded-md border border-line bg-surface-2 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand/50 focus:bg-brand/[0.03]"
                        />

                      </div>

                      {/* GPS */}

                      <div className="md:col-span-2">

                        <div className="flex flex-col gap-4 rounded-lg border border-brand/10 bg-brand/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between">

                          <div>

                            <p className="text-sm font-bold">
                              Position GPS
                            </p>

                            <p className="mt-1 text-xs text-muted">
                              La position permet de
                              localiser précisément le
                              lieu de livraison.
                            </p>

                            {delivery.latitude &&
                            delivery.longitude ? (
                              <p className="mt-2 text-xs text-success">
                                Position récupérée
                              </p>
                            ) : (
                              <p className="mt-2 text-xs text-muted">
                                Position non récupérée (facultatif)
                              </p>
                            )}

                          </div>

                          <button
                            type="button"
                            onClick={
                              getCurrentLocation
                            }
                            disabled={buying}
                            className="rounded-md border border-brand/20 bg-brand/[0.06] px-4 py-3 text-xs font-bold text-brand transition hover:border-brand/50 hover:bg-brand/[0.12]"
                          >
                            Utiliser ma position
                          </button>

                        </div>

                      </div>

                      {/* DATE */}

                      <div>

                        <label className="mb-2 block text-xs font-bold text-ink-soft">
                          Date de livraison *
                        </label>

                        <input
                          type="date"
                          value={
                            delivery.delivery_date
                          }
                          min={
                            new Date()
                              .toISOString()
                              .split("T")[0]
                          }
                          onChange={(event) =>
                            handleDeliveryChange(
                              "delivery_date",
                              event.target.value
                            )
                          }
                          disabled={buying}
                          className="w-full rounded-md border border-line bg-surface-2 px-4 py-3 text-sm text-ink outline-none transition focus:border-brand/50 focus:bg-brand/[0.03]"
                        />

                      </div>

                      {/* HEURE */}

                      <div>

                        <label className="mb-2 block text-xs font-bold text-ink-soft">
                          Heure de livraison *
                        </label>

                        <input
                          type="time"
                          value={
                            delivery.delivery_time
                          }
                          onChange={(event) =>
                            handleDeliveryChange(
                              "delivery_time",
                              event.target.value
                            )
                          }
                          disabled={buying}
                          className="w-full rounded-md border border-line bg-surface-2 px-4 py-3 text-sm text-ink outline-none transition focus:border-brand/50 focus:bg-brand/[0.03]"
                        />

                      </div>

                      {/* NOTE */}

                      <div className="md:col-span-2">

                        <label className="mb-2 block text-xs font-bold text-ink-soft">
                          Note de livraison
                        </label>

                        <textarea
                          value={
                            delivery.delivery_note
                          }
                          onChange={(event) =>
                            handleDeliveryChange(
                              "delivery_note",
                              event.target.value
                            )
                          }
                          placeholder="Ex. Appelez-moi avant d'arriver..."
                          disabled={buying}
                          rows={3}
                          className="w-full resize-none rounded-md border border-line bg-surface-2 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand/50 focus:bg-brand/[0.03]"
                        />

                      </div>

                    </div>

                    {/* CONFIRMATION */}

                    <div className="mt-8 flex flex-col gap-5 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">

                      <div>

                        <p className="text-xs text-muted">
                          Total de la commande
                        </p>

                        <p className="mt-1 text-2xl font-display font-semibold text-brand">
                          {total.toLocaleString(
                            "fr-FR"
                          )}{" "}
                          <span className="text-xs text-brand">
                            FCFA
                          </span>
                        </p>

                      </div>

                      <button
                        type="button"
                        onClick={
                          orderWithDelivery
                        }
                        disabled={buying}
                        className="rounded-md bg-brand px-7 py-4 text-sm font-bold text-on-brand transition disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {buying
                          ? "Création de la commande..."
                          : "Confirmer la commande"}
                      </button>

                    </div>

                  </div>

                </section>

              </AnimatedContainer>
            )}

          </div>
        )}

      </div>

    </main>
  );
}