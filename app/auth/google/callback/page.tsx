"use client";
import { API_URL } from "@/lib/config";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { notifyLocalStorageChange } from "@/lib/useLocalStorage";

interface User {
    id: number;
    name: string;
    email: string;
    role?: string;
}

interface MeResponse {
    user: User;
}

export default function GoogleCallbackPage() {
    const router = useRouter();

    const [error, setError] = useState("");

    useEffect(() => {
        const handleGoogleCallback = async () => {
            try {
                // ==========================================
                // 1. Vérifier s'il y a une erreur Google
                // ==========================================

                const params = new URLSearchParams(
                    window.location.search
                );

                const googleError = params.get("error");

                if (googleError) {
                    throw new Error(
                        "La connexion avec Google a échoué."
                    );
                }

                // ==========================================
                // 2. Récupérer le token envoyé par Laravel
                // ==========================================

                const hash = window.location.hash;

                if (!hash) {
                    throw new Error(
                        "Aucun token d'authentification n'a été reçu."
                    );
                }

                const hashParams = new URLSearchParams(
                    hash.substring(1)
                );

                const token = hashParams.get("token");

                if (!token) {
                    throw new Error(
                        "Le token Google est introuvable."
                    );
                }

                // ==========================================
                // 3. Sauvegarder le token
                // ==========================================

                localStorage.setItem("token", token);

                // ==========================================
                // 4. Récupérer l'utilisateur connecté
                // ==========================================

                const response = await fetch(
                    `${API_URL}/user`,
                    {
                        method: "GET",
                        headers: {
                            Accept: "application/json",
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        "Impossible de récupérer votre compte."
                    );
                }

                const data =
                    (await response.json()) as MeResponse;

                if (!data.user) {
                    throw new Error(
                        "Les informations de l'utilisateur sont introuvables."
                    );
                }

                // ==========================================
                // 5. Sauvegarder l'utilisateur
                // ==========================================

                localStorage.setItem(
                    "user",
                    JSON.stringify(data.user)
                );

                // Sans cette notification, AuthContext garde
                // l'ancien état (déconnecté) après la redirection.
                notifyLocalStorageChange();

                // ==========================================
                // 6. Nettoyer le token de l'URL
                // ==========================================

                window.history.replaceState(
                    {},
                    document.title,
                    window.location.pathname
                );

                // ==========================================
                // 7. Rediriger selon le rôle
                // ==========================================

                if (data.user.role === "admin") {
                    router.replace("/Admin");
                } else if (
                    data.user.role === "vendeur" ||
                    data.user.role === "seller"
                ) {
                    router.replace("/MaBoutique");
                } else {
                    router.replace("/Produits");
                }
            } catch (err) {
                console.error(
                    "Erreur connexion Google :",
                    err
                );

                localStorage.removeItem("token");
                localStorage.removeItem("user");

                if (err instanceof Error) {
                    setError(err.message);
                } else {
                    setError(
                        "Une erreur est survenue pendant la connexion Google."
                    );
                }
            }
        };

        handleGoogleCallback();
    }, [router]);

    // ==========================================
    // AFFICHAGE
    // ==========================================

    return (
        <main className="flex min-h-screen items-center justify-center bg-page px-6 text-ink">
            <div className="w-full max-w-md rounded-lg border border-line bg-surface p-8 text-center">
                {error ? (
                    <>
                      <h1 className="font-display text-2xl font-semibold">Connexion impossible</h1>
                      <p className="mt-2 text-sm text-muted">{error}</p>
                      <button type="button" onClick={() => router.replace("/")} className="mt-5 inline-flex text-sm font-semibold text-ink underline underline-offset-4 hover:text-brand">
                        ← Retour à l&apos;accueil
                      </button>
                    </>
                ) : (
                    <>

                        <h1 className="mb-3 text-2xl font-bold">
                            Connexion en cours...
                        </h1>

                        <p className="text-muted">
                            Nous finalisons votre connexion à ShopX.
                        </p>
                    </>
                )}
            </div>
        </main>
    );
}