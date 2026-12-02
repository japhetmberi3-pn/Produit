"use client";

import { useEffect, useState } from "react";

import { apiFetch, errorMessage } from "@/lib/api";

interface GmailStatus {
  connected: boolean;
  email: string | null;
}

const RESULT_MESSAGES: Record<string, string> = {
  connected: "Gmail connecté : les e-mails de commande partiront depuis ce compte.",
  "missing-permission":
    "Google n'a pas donné l'autorisation d'envoyer des e-mails. Recommencez et cochez l'accès Gmail.",
  error: "La connexion à Gmail a échoué. Réessayez.",
};

/**
 * Connexion (une seule fois) du compte Gmail qui envoie
 * les e-mails de commande aux clients, admins et vendeurs.
 */
export default function GmailSenderCard() {
  const [status, setStatus] = useState<GmailStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    // Résultat du retour Google (/Admin?gmail=...)
    const params = new URLSearchParams(window.location.search);
    const result = params.get("gmail");

    if (result) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    apiFetch<GmailStatus>("/admin/gmail")
      .then((data) => {
        setStatus(data);
        if (result) setMessage(RESULT_MESSAGES[result] ?? RESULT_MESSAGES.error);
      })
      .catch((error) => setMessage(errorMessage(error, "Statut Gmail indisponible.")));
  }, []);

  const connect = async () => {
    setBusy(true);
    setMessage("");

    try {
      const { url } = await apiFetch<{ url: string }>("/admin/gmail/connect");
      window.location.href = url;
    } catch (error) {
      setMessage(errorMessage(error, "Impossible de démarrer la connexion Gmail."));
      setBusy(false);
    }
  };

  const disconnect = async () => {
    setBusy(true);
    setMessage("");

    try {
      setStatus(await apiFetch<GmailStatus>("/admin/gmail", { method: "DELETE" }));
    } catch (error) {
      setMessage(errorMessage(error, "Impossible de déconnecter Gmail."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mb-10 rounded-lg border border-line bg-surface p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            E-mails de commande
          </h2>

          <p className="mt-1 text-sm text-muted">
            {status === null
              ? "Vérification..."
              : status.connected
              ? `Envoyés depuis ${status.email}`
              : "Aucun compte Gmail connecté : les e-mails de commande ne partent pas."}
          </p>
        </div>

        {status?.connected ? (
          <button
            type="button"
            onClick={disconnect}
            disabled={busy}
            className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-surface-2 disabled:opacity-60"
          >
            Déconnecter
          </button>
        ) : (
          <button
            type="button"
            onClick={connect}
            disabled={busy || status === null}
            className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-on-brand transition hover:bg-brand-hover disabled:opacity-60"
          >
            Connecter Gmail
          </button>
        )}
      </div>

      {message && (
        <p role="status" className="mt-4 text-sm text-ink-soft">
          {message}
        </p>
      )}
    </section>
  );
}
