"use client";
import { API_URL } from "@/lib/config";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Navbar from "@/app/components/Navbar";
interface Notification {
    id: string;
    type: string;
    data: {
        type?: string;
        message?: string;
        product_id?: number;
        product_name?: string;
        quantity?: number;
    };
    read_at: string | null;
    created_at: string;
    updated_at?: string;
}


export default function NotificationsPage() {
    const router = useRouter();

    const [notifications, setNotifications] = useState<Notification[]>(
        []
    );

    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(
        null
    );
    const [markingAll, setMarkingAll] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");


    /*
     * TOKEN
     */
    const getToken = () => {
        if (typeof window === "undefined") {
            return null;
        }

        return localStorage.getItem("token");
    };

    /*
     * DÉCONNEXION
     */
    const forceLogout = useCallback(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        router.push("/");
    }, [router]);


    /*
     * RÉCUPÉRER LES NOTIFICATIONS
     */
    const fetchNotifications = useCallback(async () => {
        const token = getToken();

        if (!token) {
            forceLogout();
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/notifications`,
                {
                    method: "GET",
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

            const text = await response.text();
            const data = text ? JSON.parse(text) : {};

            console.log(
                "Notifications reçues depuis Laravel :",
                data
            );

            if (!response.ok) {
                throw new Error(
                    data.message ||
                        "Impossible de récupérer les notifications."
                );
            }

            if (Array.isArray(data)) {
                setNotifications(data);
            } else if (Array.isArray(data.notifications)) {
                setNotifications(data.notifications);
            } else {
                setNotifications([]);
            }
        } catch (err) {
            console.error(
                "Erreur récupération notifications :",
                err
            );

            setError(
                err instanceof Error
                    ? err.message
                    : "Une erreur est survenue."
            );
        } finally {
            setLoading(false);
        }
    }, [forceLogout]);

    /*
     * CHARGEMENT AUTOMATIQUE
     */
    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    /*
     * NOTIFICATIONS NON LUES
     */
    const unreadCount = notifications.filter(
        (notification) => notification.read_at === null
    ).length;

    /*
     * MARQUER UNE NOTIFICATION COMME LUE
     */
    const markAsRead = async (id: string) => {
        const token = getToken();

        if (!token) {
            forceLogout();
            return;
        }

        try {
            setProcessingId(id);
            setError("");
            setSuccess("");

            const response = await fetch(
                `${API_URL}/notifications/${id}/read`,
                {
                    method: "PATCH",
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

            const text = await response.text();
            const data = text ? JSON.parse(text) : {};

            if (!response.ok) {
                throw new Error(
                    data.message ||
                        "Impossible de marquer la notification comme lue."
                );
            }

            setNotifications(
                (currentNotifications) =>
                    currentNotifications.map(
                        (notification) =>
                            notification.id === id
                                ? {
                                      ...notification,
                                      read_at:
                                          new Date().toISOString(),
                                  }
                                : notification
                    )
            );

            setSuccess("Notification marquée comme lue.");
        } catch (err) {
            console.error(
                "Erreur notification :",
                err
            );

            setError(
                err instanceof Error
                    ? err.message
                    : "Une erreur est survenue."
            );
        } finally {
            setProcessingId(null);
        }
    };

    /*
     * MARQUER TOUTES LES NOTIFICATIONS COMME LUES
     */
    const markAllAsRead = async () => {
        const token = getToken();

        if (!token) {
            forceLogout();
            return;
        }

        if (unreadCount === 0) {
            return;
        }

        try {
            setMarkingAll(true);
            setError("");
            setSuccess("");

            const response = await fetch(
                `${API_URL}/notifications/read-all`,
                {
                    method: "PATCH",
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

            const text = await response.text();
            const data = text ? JSON.parse(text) : {};

            if (!response.ok) {
                throw new Error(
                    data.message ||
                        "Impossible de marquer toutes les notifications comme lues."
                );
            }

            setNotifications(
                (currentNotifications) =>
                    currentNotifications.map(
                        (notification) => ({
                            ...notification,
                            read_at:
                                notification.read_at ??
                                new Date().toISOString(),
                        })
                    )
            );

            setSuccess(
                "Toutes les notifications ont été marquées comme lues."
            );
        } catch (err) {
            console.error(
                "Erreur marquage de toutes les notifications :",
                err
            );

            setError(
                err instanceof Error
                    ? err.message
                    : "Une erreur est survenue."
            );
        } finally {
            setMarkingAll(false);
        }
    };

    /*
     * SUPPRIMER UNE NOTIFICATION
     */
    const deleteNotification = async (id: string) => {
        const token = getToken();

        if (!token) {
            forceLogout();
            return;
        }

        const confirmed = window.confirm(
            "Voulez-vous vraiment supprimer cette notification ?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setProcessingId(id);
            setError("");
            setSuccess("");

            const response = await fetch(
                `${API_URL}/notifications/${id}`,
                {
                    method: "DELETE",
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

            const text = await response.text();
            const data = text ? JSON.parse(text) : {};

            if (!response.ok) {
                throw new Error(
                    data.message ||
                        "Impossible de supprimer la notification."
                );
            }

            setNotifications(
                (currentNotifications) =>
                    currentNotifications.filter(
                        (notification) =>
                            notification.id !== id
                    )
            );

            setSuccess(
                "Notification supprimée avec succès."
            );
        } catch (err) {
            console.error(
                "Erreur suppression notification :",
                err
            );

            setError(
                err instanceof Error
                    ? err.message
                    : "Une erreur est survenue."
            );
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <main className="min-h-screen bg-page text-ink">
            {/* ===================================================== */}
            {/* NAVIGATION */}
            {/* ===================================================== */}

            <Navbar />

            {/* ===================================================== */}
            {/* CONTENU */}
            {/* ===================================================== */}

            <div className="relative overflow-hidden">

                <div className="relative mx-auto max-w-6xl px-5 py-10 lg:px-8">

                    {/* HERO */}
                    <div className="mb-10">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand">
                            <span className="h-1.5 w-1.5 rounded-full bg-brand text-on-brand" />
                            Centre de notifications
                        </div>

                        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                            <div>
                                <h1 className="text-4xl font-display font-semibold tracking-tight sm:text-5xl">
                                    Vos{" "}
                                    notifications
                                </h1>

                                <p className="mt-3 max-w-2xl text-muted">
                                    Retrouvez ici toutes les informations
                                    importantes concernant vos achats et
                                    votre compte ShopX.
                                </p>
                            </div>

                            {/* COMPTEUR */}
                            <div className="flex items-center gap-3 rounded-lg border border-line bg-surface px-5 py-4">

                                <div>
                                    <p className="text-2xl font-display font-semibold text-ink">
                                        {unreadCount}
                                    </p>

                                    <p className="text-xs text-muted">
                                        non lue
                                        {unreadCount > 1
                                            ? "s"
                                            : ""}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ACTION BAR */}
                    <div className="mb-8 flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-1 rounded-full bg-brand text-on-brand" />

                            <div>
                                <p className="text-sm font-semibold text-ink">
                                    Centre de notification
                                </p>

                                <p className="text-xs text-muted">
                                    Gérez vos alertes ShopX
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={markAllAsRead}
                            disabled={
                                unreadCount === 0 ||
                                markingAll
                            }
                            className="rounded-md bg-brand px-5 py-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-40 text-on-brand"
                        >
                            {markingAll
                                ? "Traitement..."
                                : "Tout marquer comme lu"}
                        </button>
                    </div>

                    {/* ERREUR */}
                    {error && (
                        <p role="alert" className="notice mb-6">{error}</p>
                    )}

                    {/* SUCCÈS */}
                    {success && (
                        <div className="mb-6 flex items-start gap-3 rounded-lg border border-success/20 bg-success/5 p-4 text-success">
                            <span className="text-xl">✓</span>

                            <div>
                                <p className="font-semibold">
                                    Opération réussie
                                </p>

                                <p className="mt-1 text-sm text-success/80">
                                    {success}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* CHARGEMENT */}
                    {loading ? (
                        <div className="rounded-xl border border-line bg-surface p-16 text-center">
                            <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />

                            <h2 className="text-lg font-bold">
                                Chargement
                            </h2>

                            <p className="mt-2 text-sm text-muted">
                                Récupération de vos notifications...
                            </p>
                        </div>
                    ) : notifications.length === 0 ? (
                        /* AUCUNE NOTIFICATION */
                        <div className="relative overflow-hidden rounded-xl border border-line bg-transparent p-12 text-center">

                            <div className="relative">

                                <h2 className="text-2xl font-display font-semibold">
                                    Aucune notification
                                </h2>

                                <p className="mx-auto mt-3 max-w-md text-muted">
                                    Vous êtes à jour. Les nouvelles
                                    notifications apparaîtront ici
                                    automatiquement.
                                </p>

                                <button
                                    onClick={() =>
                                        router.push(
                                            "/Produits"
                                        )
                                    }
                                    className="mt-7 rounded-md bg-brand px-6 py-3 text-sm font-bold transition text-on-brand"
                                >
                                    Découvrir le catalogue →
                                </button>
                            </div>
                </div>
            ) : (
                /* LISTE */
                <div className="space-y-4">
                    {notifications.map(
                        (notification) => {
                            const isUnread =
                                notification.read_at ===
                                null;

                            return (
                                <div
                                    key={
                                        notification.id
                                    }
                                    className={`group relative overflow-hidden rounded-lg border p-5 transition duration-300  ${
                                        isUnread
                                            ? "border-brand/30 bg-brand/30"
                                            : "border-line bg-surface hover:border-ink/20"
                                    }`}
                                >
                                    {/* INDICATEUR NON LUE */}
                                    {isUnread && (
                                        <div className="absolute left-0 top-0 h-full w-1 bg-brand text-on-brand" />
                                    )}

                                    <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">

                                        {/* CONTENU */}
                                        <div className="flex min-w-0 gap-4">

                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-bold text-ink">
                                    {notification
                                        .data
                                        ?.message ||
                                        "Nouvelle notification"}
                                </h3>

                                {isUnread && (
                                    <span className="rounded-full bg-brand/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-brand">
                                        Nouveau
                                    </span>
                                )}
                            </div>

                            {/* PRODUIT */}
                            {notification
                                .data
                                ?.product_name && (
                                <div className="mt-3 rounded-md border border-line bg-surface-2 px-3 py-2">
                                    <p className="text-xs uppercase tracking-wider text-muted">
                                        Produit
                                    </p>

                                    <p className="mt-1 text-sm font-semibold text-ink-soft">
                                        {
                                            notification
                                                .data
                                                .product_name
                                        }
                                    </p>
                                </div>
                            )}

                            {/* QUANTITÉ */}
                            {notification
                                .data
                                ?.quantity !==
                                undefined && (
                                <p className="mt-3 text-sm text-muted">
                                    Quantité :{" "}
                                    <span className="font-semibold text-ink-soft">
                                        {
                                            notification
                                                .data
                                                .quantity
                                        }
                                    </span>
                                </p>
                            )}

                            {/* DATE */}
                            <p className="mt-3 text-xs text-muted">
                                {new Date(
                                    notification.created_at
                                ).toLocaleString(
                                    "fr-FR"
                                )}
                            </p>

                            {/* STATUT */}
                            <div className="mt-3 flex items-center gap-2">
                                <span
                                    className={`h-1.5 w-1.5 rounded-full ${
                                        isUnread
                                            ? "bg-brand text-on-brand"
                                            : "bg-success text-on-brand"
                                    }`}
                                />

                                <span
                                    className={`text-xs font-semibold ${
                                        isUnread
                                            ? "text-brand"
                                            : "text-success"
                                    }`}
                                                >
                                                    {isUnread
                                                        ? "Non lue"
                                                        : "Lue"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                        {/* ACTIONS */}
                                        <div className="flex shrink-0 gap-2 md:pt-1">
                                            {isUnread && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        markAsRead(
                                                            notification.id
                                                        )
                                                    }
                                                    disabled={
                                                        processingId ===
                                                            notification.id ||
                                                        markingAll
                                                    }
                                                    className="rounded-md border border-success/20 bg-success/5 px-4 py-2.5 text-xs font-bold text-success transition hover:border-success/40 hover:bg-success/10 disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    {processingId ===
                                                    notification.id
                                                        ? "..."
                                                        : "Lu"}
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    deleteNotification(
                                                        notification.id
                                                    )
                                                }
                                                disabled={
                                                    processingId ===
                                                        notification.id ||
                                                    markingAll
                                                }
                                                className="rounded-md border border-danger/20 bg-danger/5 px-4 py-2.5 text-xs font-bold text-danger transition hover:border-danger/40 hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                {processingId ===
                                                notification.id
                                                    ? "..."
                                                    : "Supprimer"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        }
                    )}
                </div>
            )}

                    {/* FOOTER NAVIGATION */}
                    <div className="mt-10 grid gap-3 sm:grid-cols-3">
                        <button
                            onClick={() =>
                                router.push("/Produits")
                            }
                            className="group rounded-lg border border-line bg-surface p-4 text-left transition hover:border-brand/20 hover:bg-brand/5"
                        >

                            <p className="font-bold">
                                Catalogue
                            </p>

                            <p className="mt-1 text-xs text-muted">
                                Découvrir les produits
                            </p>
                        </button>

                        <button
                            onClick={() =>
                                router.push("/Commandes")
                            }
                            className="group rounded-lg border border-line bg-surface p-4 text-left transition hover:border-brand/20 hover:bg-brand/5"
                        >

                            <p className="font-bold">
                                Mes commandes
                            </p>

                            <p className="mt-1 text-xs text-muted">
                                Suivre vos achats
                            </p>
                        </button>

                        <button
                            onClick={() =>
                                router.push("/Compte")
                            }
                            className="group rounded-lg border border-line bg-surface p-4 text-left transition hover:border-brand/20 hover:bg-brand/5"
                        >

                            <p className="font-bold">
                                Mon compte
                            </p>

                            <p className="mt-1 text-xs text-muted">
                                Gérer votre profil
                            </p>
                        </button>
                    </div>
                </div>
            </div>
        </main>
    );
}