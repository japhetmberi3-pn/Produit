"use client";

import { useEffect, useState, type ReactNode } from "react";

import { apiFetch, errorMessage } from "@/lib/api";

/*
|--------------------------------------------------------------------------
| Briques communes des modules admin (même style que le suivi des e-mails)
|--------------------------------------------------------------------------
*/

export interface Paginated<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}

export const formatCurrency = (value: number | string | null | undefined) =>
  `${new Intl.NumberFormat("fr-FR").format(Number(value ?? 0))} FCFA`;

export const formatDate = (value: string | null | undefined, withTime = true) =>
  value
    ? new Date(value).toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
      })
    : "—";

export const PAYMENT_STATUSES: Record<string, { label: string; tone: string }> = {
  pending: { label: "À encaisser", tone: "bg-brand-soft text-brand" },
  paid: { label: "Payée", tone: "bg-success-soft text-success" },
  refunded: { label: "Remboursée", tone: "bg-danger-soft text-danger" },
};

export const ORDER_STATUSES: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  preparing: "En préparation",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
};

export function Badge({ children, tone }: { children: ReactNode; tone: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone}`}>
      {children}
    </span>
  );
}

/**
 * Charge une liste paginée de l'API admin.
 * Recherche différée de 400 ms ; ignore les réponses d'un filtre abandonné.
 * Quand un filtre change, l'appelant remet la page à 1 (setPage(1)).
 */
export function useAdminList<R>(
  path: string,
  filters: Record<string, string>,
  fallbackError: string
) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<R | null>(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const filterKey = JSON.stringify(filters);
  const requestKey = `${filterKey}|${page}|${query}|${reload}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const params = new URLSearchParams(
      Object.entries(JSON.parse(filterKey) as Record<string, string>).filter(([, v]) => v)
    );
    params.set("page", String(page));
    if (query) params.set("q", query);

    const key = `${filterKey}|${page}|${query}|${reload}`;
    let cancelled = false;

    apiFetch<R>(`${path}?${params.toString()}`)
      .then((response) => {
        if (cancelled) return;
        setData(response);
        setError("");
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, fallbackError));
      })
      .finally(() => {
        if (!cancelled) setLoadedKey(key);
      });

    return () => {
      cancelled = true;
    };
  }, [path, filterKey, page, query, reload, fallbackError]);

  return {
    data,
    setData,
    error,
    setError,
    loading,
    search,
    setSearch,
    page,
    setPage,
    refresh: () => setReload((n) => n + 1),
  };
}

export function ModuleShell({
  title,
  subtitle,
  tabs,
  search,
  onSearch,
  searchPlaceholder,
  error,
  children,
  footer,
}: {
  title: string;
  subtitle?: ReactNode;
  tabs?: ReactNode;
  search?: string;
  onSearch?: (value: string) => void;
  searchPlaceholder?: string;
  error?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-line bg-surface">
      <div className="flex flex-col gap-4 border-b border-line p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
          {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {tabs}
          {onSearch && (
            <input
              type="search"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full rounded-md border border-line bg-surface px-3 py-1.5 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none sm:w-56"
            />
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="m-4 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      {children}
      {footer}
    </section>
  );
}

export function FilterTabs<K extends string>({
  options,
  value,
  onChange,
  counts,
}: {
  options: { key: K; label: string }[];
  value: K;
  onChange: (key: K) => void;
  counts?: Partial<Record<K, number>>;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="tablist">
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          role="tab"
          aria-selected={value === option.key}
          onClick={() => onChange(option.key)}
          className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
            value === option.key
              ? "bg-brand text-on-brand"
              : "border border-line text-ink-soft hover:border-brand/40"
          }`}
        >
          {option.label}
          {counts && (
            <span className="ml-1 tabular-nums opacity-75">{counts[option.key] ?? "…"}</span>
          )}
        </button>
      ))}
    </div>
  );
}

export function Pagination({
  meta,
  unit,
  loading,
  onPage,
}: {
  meta?: Paginated<unknown>;
  unit: string;
  loading: boolean;
  onPage: (page: number) => void;
}) {
  if (!meta) return null;

  return (
    <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted">
      <p>
        {meta.total} {unit}
        {meta.total > 1 ? "s" : ""}
        {meta.last_page > 1 && ` · page ${meta.current_page} / ${meta.last_page}`}
      </p>

      {meta.last_page > 1 && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onPage(meta.current_page - 1)}
            disabled={meta.current_page <= 1 || loading}
            className="rounded-md border border-line px-2.5 py-1 text-ink-soft transition hover:border-brand/40 disabled:opacity-50"
          >
            Précédent
          </button>
          <button
            type="button"
            onClick={() => onPage(meta.current_page + 1)}
            disabled={meta.current_page >= meta.last_page || loading}
            className="rounded-md border border-line px-2.5 py-1 text-ink-soft transition hover:border-brand/40 disabled:opacity-50"
          >
            Suivant
          </button>
        </div>
      )}
    </div>
  );
}

export function Table({
  headers,
  minWidth = 880,
  loading,
  empty,
  isEmpty,
  children,
}: {
  headers: string[];
  minWidth?: number;
  loading: boolean;
  empty: string;
  isEmpty: boolean;
  children: ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm" style={{ minWidth }}>
        <thead className="bg-page/50">
          <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
            {headers.map((header) => (
              <th key={header} scope="col" className="px-4 py-2.5 font-medium">
                {header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className={`divide-y divide-line/60 ${loading ? "opacity-60" : ""}`}>
          {children}

          {!loading && isEmpty && (
            <tr>
              <td colSpan={headers.length} className="px-4 py-10 text-center text-sm text-muted">
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
