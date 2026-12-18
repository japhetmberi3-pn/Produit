"use client";

import { useEffect, useState } from "react";

import { apiFetch, errorMessage } from "@/lib/api";
import { Badge, ModuleShell, formatCurrency } from "./adminUi";

interface PaymentMethod {
  id: number;
  code: string;
  name: string;
  description: string | null;
  enabled: boolean;
}

export interface PaymentModeStats {
  code: string;
  nom: string;
  actif: boolean;
  commandes: number;
  encaisse: number;
  a_encaisser: number;
  rembourse: number;
}

export interface PaymentStats {
  encaisse: number;
  a_encaisser: number;
  par_mode: PaymentModeStats[];
}

export default function AdminPayments({
  stats,
  onShowPending,
}: {
  stats?: PaymentStats;
  onShowPending: () => void;
}) {
  const [methods, setMethods] = useState<PaymentMethod[] | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    apiFetch<PaymentMethod[]>("/admin/payment-methods")
      .then((data) => {
        if (!cancelled) setMethods(data);
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Modes de paiement indisponibles."));
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const toggle = async (method: PaymentMethod) => {
    setSaving(method.id);
    setError("");
    try {
      const { payment_method } = await apiFetch<{ payment_method: PaymentMethod }>(
        `/admin/payment-methods/${method.id}`,
        { method: "PATCH", body: { enabled: !method.enabled } }
      );
      setMethods((list) => list?.map((m) => (m.id === method.id ? payment_method : m)) ?? null);
    } catch (err) {
      setError(errorMessage(err, "Modification impossible."));
    } finally {
      setSaving(null);
    }
  };

  const statsFor = (code: string) => stats?.par_mode.find((m) => m.code === code);

  return (
    <div className="space-y-6">
      {/* Totaux */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-lg border border-line bg-surface p-6">
          <p className="text-sm text-muted">Encaissé</p>
          <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-success">
            {formatCurrency(stats?.encaisse)}
          </p>
          <p className="mt-2 text-xs text-muted">Commandes marquées payées</p>
        </div>

        <div className="rounded-lg border border-line bg-surface p-6">
          <p className="text-sm text-muted">À encaisser</p>
          <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-brand">
            {formatCurrency(stats?.a_encaisser)}
          </p>
          <button
            type="button"
            onClick={onShowPending}
            className="mt-2 text-xs font-semibold text-ink underline underline-offset-4 hover:text-brand"
          >
            Voir les commandes à encaisser →
          </button>
        </div>
      </div>

      {/* Modes de paiement */}
      <ModuleShell
        title="Modes de paiement"
        subtitle="Les modes activés sont proposés aux clients dans le panier."
        error={error}
      >
        <ul className="divide-y divide-line/60">
          {methods === null && !error && (
            <li className="px-5 py-8 text-center text-sm text-muted">Chargement…</li>
          )}

          {methods?.map((method) => {
            const s = statsFor(method.code);

            return (
              <li key={method.id} className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-ink">{method.name}</p>
                    {method.enabled ? (
                      <Badge tone="bg-success-soft text-success">Activé</Badge>
                    ) : (
                      <Badge tone="border border-line text-muted">Désactivé</Badge>
                    )}
                  </div>
                  {method.description && <p className="mt-1 text-sm text-muted">{method.description}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <dl className="grid grid-cols-3 gap-6 text-sm">
                    <div>
                      <dt className="text-xs text-muted">Commandes</dt>
                      <dd className="font-semibold tabular-nums text-ink">{s?.commandes ?? 0}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted">Encaissé</dt>
                      <dd className="whitespace-nowrap font-semibold tabular-nums text-success">
                        {formatCurrency(s?.encaisse)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted">À encaisser</dt>
                      <dd className="whitespace-nowrap font-semibold tabular-nums text-brand">
                        {formatCurrency(s?.a_encaisser)}
                      </dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={method.enabled}
                    aria-label={`${method.enabled ? "Désactiver" : "Activer"} ${method.name}`}
                    disabled={saving === method.id}
                    onClick={() => toggle(method)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-50 ${
                      method.enabled ? "bg-brand" : "bg-line"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow transition-all ${
                        method.enabled ? "left-[22px]" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </ModuleShell>
    </div>
  );
}
