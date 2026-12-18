"use client";

import { useEffect, useState } from "react";

import { apiFetch, errorMessage } from "@/lib/api";

interface GmailStatus {
  connected: boolean;
  email: string | null;
  needs_reconnect?: boolean;
  pending_emails?: number;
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
              : status.needs_reconnect
              ? `L'autorisation Google de ${status.email} a expiré : reconnectez Gmail pour que les e-mails repartent.`
              : "Aucun compte Gmail connecté : les e-mails de commande ne partent pas."}
          </p>
        </div>

        {status?.connected ? (
          <span className="inline-flex items-center gap-2 rounded-xl border border-success/20 bg-success/10 px-4 py-2.5 text-sm font-semibold text-success">
            <span className="h-2 w-2 rounded-full bg-success" />
            Connecté
          </span>
        ) : (
          <button
            type="button"
            onClick={connect}
            disabled={busy || status === null}
            className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-on-brand transition hover:bg-brand-hover disabled:opacity-60"
          >
            {status?.needs_reconnect ? "Reconnecter Gmail" : "Connecter Gmail"}
          </button>
        )}
      </div>

      {(status?.pending_emails ?? 0) > 0 && (
        <p role="status" className="mt-4 rounded-md border border-star/30 bg-star/10 px-3 py-2 text-sm text-ink">
          {status?.pending_emails} e-mail(s) de commande en attente :{" "}
          {status?.connected
            ? "ils sont en cours de renvoi."
            : "ils partiront automatiquement dès que Gmail sera reconnecté."}
        </p>
      )}

      {message && (
        <p role="status" className="mt-4 text-sm text-ink-soft">
          {message}
        </p>
      )}
    </section>
  );
}
