"use client";

import { useEffect, useState } from "react";

import { apiFetch, errorMessage } from "@/lib/api";

interface EmailLog {
  id: number;
  order_id: number | null;
  email: string;
  audience: "client" | "vendeur" | "admin";
  status: "sent" | "pending" | "failed";
  attempts: number;
  sent_at: string | null;
  opened_at: string | null;
  last_opened_at: string | null;
  open_count: number;
  created_at: string;
  user: { id: number; name: string; role: string } | null;
}

interface Stats {
  total: number;
  sent: number;
  not_sent: number;
  opened: number;
  not_opened: number;
  open_rate: number;
}

interface EmailsResponse {
  stats: Stats;
  emails: {
    data: EmailLog[];
    current_page: number;
    last_page: number;
    total: number;
  };
}

type Filter = "all" | "sent" | "not_sent" | "opened" | "not_opened";

const FILTERS: { key: Filter; label: string; query: string }[] = [
  { key: "all", label: "Tous", query: "" },
  { key: "sent", label: "Reçus", query: "status=sent" },
  { key: "not_sent", label: "Non reçus", query: "status=pending" },
  { key: "opened", label: "Ouverts", query: "opened=1" },
  { key: "not_opened", label: "Non ouverts", query: "opened=0" },
];

const AUDIENCES: Record<EmailLog["audience"], string> = {
  client: "Client",
  vendeur: "Vendeur",
  admin: "Admin",
};

const formatDate = (value: string | null) =>
  value
    ? new Date(value).toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

/**
 * Suivi des e-mails de commande :
 * reçus / non reçus, ouverts / non ouverts.
 */
export default function EmailTrackingCard() {
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<EmailsResponse | null>(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");

  // Requête courante : on charge tant que sa réponse n'est pas arrivée.
  const requestKey = `${filter}|${page}|${query}`;
  const loading = loadedKey !== requestKey;

  // Recherche lancée 400 ms après la dernière frappe.
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const params = new URLSearchParams(
      FILTERS.find((f) => f.key === filter)?.query ?? ""
    );
    params.set("page", String(page));
    if (query) params.set("q", query);

    const key = `${filter}|${page}|${query}`;
    let cancelled = false;

    apiFetch<EmailsResponse>(`/admin/emails?${params.toString()}`)
      .then((response) => {
        if (cancelled) return;
        setData(response);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(errorMessage(err, "Suivi des e-mails indisponible."));
      })
      .finally(() => {
        if (!cancelled) setLoadedKey(key);
      });

    // Ignore la réponse d'un filtre abandonné entre-temps.
    return () => {
      cancelled = true;
    };
  }, [filter, page, query]);

  const stats = data?.stats;
  const emails = data?.emails;

  const counts: Record<Filter, number | undefined> = {
    all: stats?.total,
    sent: stats?.sent,
    not_sent: stats?.not_sent,
    opened: stats?.opened,
    not_opened: stats?.not_opened,
  };

  const yes = (label: string, tone: string) => (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone}`}>
      {label}
    </span>
  );

  return (
    <section className="mb-10 rounded-lg border border-line bg-surface">
      {/* En-tête : titre, filtres, recherche */}
      <div className="flex flex-col gap-4 border-b border-line p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Suivi des e-mails
          </h2>
          {stats && (
            <p className="text-xs text-muted">
              Taux d&apos;ouverture : {stats.open_rate} %
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-1.5" role="tablist">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={filter === f.key}
                onClick={() => {
                  setFilter(f.key);
                  setPage(1);
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  filter === f.key
                    ? "bg-brand text-on-brand"
                    : "border border-line text-ink-soft hover:border-brand/40"
                }`}
              >
                {f.label}
                <span className="ml-1 tabular-nums opacity-75">
                  {counts[f.key] ?? "…"}
                </span>
              </button>
            ))}
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nom, email ou n° de commande"
            aria-label="Rechercher un destinataire"
            className="w-full rounded-md border border-line bg-surface px-3 py-1.5 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none sm:w-56"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="m-4 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      {/* Tableau */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead className="bg-page/50">
            <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
              <th scope="col" className="px-4 py-2.5 font-medium">Destinataire</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Email</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Rôle</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Commande</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Reçu</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Envoyé le</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Ouvert</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Ouvert le</th>
            </tr>
          </thead>

          <tbody className={`divide-y divide-line/60 ${loading ? "opacity-60" : ""}`}>
            {emails?.data.map((log) => (
              <tr key={log.id} className="transition hover:bg-page/40">
                <td className="px-4 py-2.5 font-medium text-ink">
                  {log.user?.name ?? "Compte supprimé"}
                </td>
                <td className="px-4 py-2.5 text-ink-soft">{log.email}</td>
                <td className="px-4 py-2.5 text-ink-soft">{AUDIENCES[log.audience]}</td>
                <td className="px-4 py-2.5 tabular-nums text-ink-soft">
                  {log.order_id ? `#${log.order_id}` : "—"}
                </td>

                <td className="px-4 py-2.5">
                  {log.status === "sent"
                    ? yes("Oui", "bg-success-soft text-success")
                    : yes(
                        log.status === "failed" ? "Abandonné" : "Non",
                        "bg-danger-soft text-danger"
                      )}
                </td>
                <td className="px-4 py-2.5 tabular-nums text-muted">
                  {log.status === "sent"
                    ? formatDate(log.sent_at)
                    : `${log.attempts} essai${log.attempts > 1 ? "s" : ""}`}
                </td>

                <td className="px-4 py-2.5">
                  {log.opened_at
                    ? yes(
                        log.open_count > 1 ? `Oui (${log.open_count}×)` : "Oui",
                        "bg-brand-soft text-brand"
                      )
                    : log.status === "sent"
                    ? yes("Non", "border border-line text-muted")
                    : <span className="text-muted">—</span>}
                </td>
                <td className="px-4 py-2.5 tabular-nums text-muted">
                  {formatDate(log.opened_at)}
                </td>
              </tr>
            ))}

            {!loading && emails?.data.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-muted">
                  Aucun e-mail pour ce filtre.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pied : pagination */}
      {emails && (
        <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted">
          <p>
            {emails.total} e-mail{emails.total > 1 ? "s" : ""}
            {emails.last_page > 1 && ` · page ${emails.current_page} / ${emails.last_page}`}
          </p>

          {emails.last_page > 1 && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => p - 1)}
                disabled={page <= 1 || loading}
                className="rounded-md border border-line px-2.5 py-1 text-ink-soft transition hover:border-brand/40 disabled:opacity-50"
              >
                Précédent
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= emails.last_page || loading}
                className="rounded-md border border-line px-2.5 py-1 text-ink-soft transition hover:border-brand/40 disabled:opacity-50"
              >
                Suivant
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
