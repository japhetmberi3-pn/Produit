"use client";

import { useState } from "react";

import { apiFetch, errorMessage } from "@/lib/api";
import {
  Badge,
  FilterTabs,
  ModuleShell,
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  Pagination,
  Table,
  formatCurrency,
  formatDate,
  useAdminList,
  type Paginated,
} from "./adminUi";

interface AdminOrder {
  id: number;
  status: string;
  order_type: "purchase" | "delivery";
  payment_method: string;
  payment_status: "pending" | "paid" | "refunded";
  paid_at: string | null;
  recipient_name: string | null;
  phone: string | null;
  city: string | null;
  created_at: string;
  total: number;
  user: { id: number; name: string; email: string } | null;
  items: { id: number; quantity: number; price: number; product: { id: number; name: string } | null }[];
}

interface OrdersResponse {
  /** code du mode de paiement → nom affiché */
  methods: Record<string, string>;
  counts: Record<"all" | "pending" | "paid" | "refunded", number>;
  orders: Paginated<AdminOrder>;
}

type Filter = "all" | "pending" | "paid" | "refunded";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "pending", label: "À encaisser" },
  { key: "paid", label: "Payées" },
  { key: "refunded", label: "Remboursées" },
];

export default function AdminOrders({ initialFilter = "all" }: { initialFilter?: Filter }) {
  const [filter, setFilter] = useState<Filter>(initialFilter);
  const [updating, setUpdating] = useState<number | null>(null);

  const list = useAdminList<OrdersResponse>(
    "/admin/orders",
    { payment_status: filter === "all" ? "" : filter },
    "Impossible de charger les commandes."
  );

  const orders = list.data?.orders;

  const setPayment = async (order: AdminOrder, payment_status: AdminOrder["payment_status"]) => {
    if (payment_status === "refunded" && !window.confirm(`Marquer la commande #${order.id} comme remboursée ?`)) {
      return;
    }

    setUpdating(order.id);
    try {
      await apiFetch(`/admin/orders/${order.id}/payment`, {
        method: "PATCH",
        body: { payment_status },
      });
      list.refresh();
    } catch (err) {
      list.setError(errorMessage(err, "Mise à jour du paiement impossible."));
    } finally {
      setUpdating(null);
    }
  };

  return (
    <ModuleShell
      title="Commandes"
      subtitle="Toutes les commandes de la plateforme, avec leur mode et leur statut de paiement."
      tabs={
        <FilterTabs
          options={FILTERS}
          value={filter}
          counts={list.data?.counts}
          onChange={(key) => {
            setFilter(key);
            list.setPage(1);
          }}
        />
      }
      search={list.search}
      onSearch={list.setSearch}
      searchPlaceholder="N°, client, téléphone"
      error={list.error}
      footer={<Pagination meta={orders} unit="commande" loading={list.loading} onPage={list.setPage} />}
    >
      <Table
        headers={["Commande", "Client", "Articles", "Total", "Type", "Statut", "Paiement", "Action"]}
        minWidth={1040}
        loading={list.loading}
        isEmpty={orders?.data.length === 0}
        empty="Aucune commande pour ce filtre."
      >
        {orders?.data.map((order) => {
          const payment = PAYMENT_STATUSES[order.payment_status] ?? PAYMENT_STATUSES.pending;
          const busy = updating === order.id;

          return (
            <tr key={order.id} className="align-top transition hover:bg-page/40">
              <td className="px-4 py-2.5">
                <p className="font-medium tabular-nums text-ink">#{order.id}</p>
                <p className="text-xs tabular-nums text-muted">{formatDate(order.created_at)}</p>
              </td>

              <td className="px-4 py-2.5">
                <p className="font-medium text-ink">{order.user?.name ?? "Compte supprimé"}</p>
                <p className="text-xs text-muted">
                  {order.order_type === "delivery"
                    ? [order.recipient_name, order.phone, order.city].filter(Boolean).join(" · ")
                    : order.user?.email}
                </p>
              </td>

              <td className="max-w-[220px] px-4 py-2.5 text-ink-soft">
                {order.items.map((item) => (
                  <p key={item.id} className="truncate text-xs">
                    {item.quantity} × {item.product?.name ?? "Produit supprimé"}
                  </p>
                ))}
              </td>

              <td className="whitespace-nowrap px-4 py-2.5 font-semibold tabular-nums text-ink">
                {formatCurrency(order.total)}
              </td>

              <td className="px-4 py-2.5 text-ink-soft">
                {order.order_type === "delivery" ? "Livraison" : "Achat direct"}
              </td>

              <td className="px-4 py-2.5 text-ink-soft">{ORDER_STATUSES[order.status] ?? order.status}</td>

              <td className="px-4 py-2.5">
                <Badge tone={payment.tone}>{payment.label}</Badge>
                <p className="mt-1 text-xs text-muted">
                  {list.data?.methods[order.payment_method] ?? order.payment_method}
                </p>
                {order.paid_at && (
                  <p className="text-xs tabular-nums text-muted">le {formatDate(order.paid_at)}</p>
                )}
              </td>

              <td className="px-4 py-2.5">
                {order.payment_status === "pending" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setPayment(order, "paid")}
                    className="whitespace-nowrap rounded-md bg-brand px-2.5 py-1.5 text-xs font-semibold text-on-brand transition disabled:opacity-50"
                  >
                    {busy ? "…" : "Marquer payée"}
                  </button>
                )}

                {order.payment_status === "paid" && (
                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setPayment(order, "pending")}
                      className="whitespace-nowrap rounded-md border border-line px-2.5 py-1 text-xs text-ink-soft transition hover:border-brand/40 disabled:opacity-50"
                    >
                      Annuler l&apos;encaissement
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setPayment(order, "refunded")}
                      className="whitespace-nowrap rounded-md border border-danger/30 px-2.5 py-1 text-xs text-danger transition hover:bg-danger-soft disabled:opacity-50"
                    >
                      Rembourser
                    </button>
                  </div>
                )}

                {order.payment_status === "refunded" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setPayment(order, "pending")}
                    className="whitespace-nowrap rounded-md border border-line px-2.5 py-1 text-xs text-ink-soft transition hover:border-brand/40 disabled:opacity-50"
                  >
                    Remettre à encaisser
                  </button>
                )}
              </td>
            </tr>
          );
        })}
      </Table>
    </ModuleShell>
  );
}
