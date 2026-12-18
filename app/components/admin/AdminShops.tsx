"use client";

import Link from "next/link";

import { ModuleShell, Pagination, Table, formatDate, useAdminList, type Paginated } from "./adminUi";

interface AdminShop {
  id: number;
  name: string;
  description: string | null;
  products_count: number;
  stock_total: number | string | null;
  created_at: string;
  user: { id: number; name: string; email: string } | null;
}

interface ShopsResponse {
  counts: { all: number };
  shops: Paginated<AdminShop>;
}

export default function AdminShops() {
  const list = useAdminList<ShopsResponse>("/admin/shops", {}, "Impossible de charger les boutiques.");
  const shops = list.data?.shops;

  return (
    <ModuleShell
      title="Boutiques"
      subtitle={list.data ? `${list.data.counts.all} boutique(s) sur la plateforme.` : "Boutiques des vendeurs."}
      search={list.search}
      onSearch={list.setSearch}
      searchPlaceholder="Boutique ou vendeur"
      error={list.error}
      footer={<Pagination meta={shops} unit="boutique" loading={list.loading} onPage={list.setPage} />}
    >
      <Table
        headers={["Boutique", "Vendeur", "Produits", "Stock total", "Créée le"]}
        minWidth={720}
        loading={list.loading}
        isEmpty={shops?.data.length === 0}
        empty="Aucune boutique."
      >
        {shops?.data.map((shop) => (
          <tr key={shop.id} className="transition hover:bg-page/40">
            <td className="max-w-[320px] px-4 py-2.5">
              <Link href={`/Boutique/${shop.id}`} className="font-medium text-ink hover:text-brand">
                {shop.name}
              </Link>
              {shop.description && <p className="truncate text-xs text-muted">{shop.description}</p>}
            </td>
            <td className="px-4 py-2.5">
              <p className="text-ink-soft">{shop.user?.name ?? "—"}</p>
              <p className="text-xs text-muted">{shop.user?.email}</p>
            </td>
            <td className="px-4 py-2.5 tabular-nums text-ink-soft">{shop.products_count}</td>
            <td className="px-4 py-2.5 tabular-nums text-ink-soft">{Number(shop.stock_total ?? 0)}</td>
            <td className="px-4 py-2.5 tabular-nums text-muted">{formatDate(shop.created_at, false)}</td>
          </tr>
        ))}
      </Table>
    </ModuleShell>
  );
}
