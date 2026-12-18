"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Badge,
  FilterTabs,
  ModuleShell,
  Pagination,
  Table,
  formatCurrency,
  formatDate,
  useAdminList,
  type Paginated,
} from "./adminUi";

interface AdminProduct {
  id: number;
  name: string;
  price: number;
  stock: number;
  sold: number | string | null;
  created_at: string;
  shop: { id: number; name: string } | null;
  user: { id: number; name: string } | null;
}

interface ProductsResponse {
  counts: Record<"all" | "out" | "low", number>;
  products: Paginated<AdminProduct>;
}

type Filter = "all" | "low" | "out";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Tous" },
  { key: "low", label: "Stock faible" },
  { key: "out", label: "Rupture" },
];

const stockBadge = (stock: number) =>
  stock <= 0 ? (
    <Badge tone="bg-danger-soft text-danger">Rupture</Badge>
  ) : stock <= 5 ? (
    <Badge tone="bg-brand-soft text-brand">{stock} restant{stock > 1 ? "s" : ""}</Badge>
  ) : (
    <Badge tone="bg-success-soft text-success">{stock} en stock</Badge>
  );

export default function AdminCatalog() {
  const [filter, setFilter] = useState<Filter>("all");

  const list = useAdminList<ProductsResponse>(
    "/admin/products",
    { stock: filter === "all" ? "" : filter },
    "Impossible de charger le catalogue."
  );

  const products = list.data?.products;

  return (
    <ModuleShell
      title="Catalogue"
      subtitle="Produits de toutes les boutiques, stock et ventes."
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
      searchPlaceholder="Nom du produit"
      error={list.error}
      footer={<Pagination meta={products} unit="produit" loading={list.loading} onPage={list.setPage} />}
    >
      <Table
        headers={["Produit", "Boutique", "Vendeur", "Prix", "Stock", "Vendus", "Ajouté le"]}
        loading={list.loading}
        isEmpty={products?.data.length === 0}
        empty="Aucun produit pour ce filtre."
      >
        {products?.data.map((product) => (
          <tr key={product.id} className="transition hover:bg-page/40">
            <td className="px-4 py-2.5">
              <Link href={`/Produits/${product.id}`} className="font-medium text-ink hover:text-brand">
                {product.name}
              </Link>
            </td>
            <td className="px-4 py-2.5 text-ink-soft">
              {product.shop ? (
                <Link href={`/Boutique/${product.shop.id}`} className="hover:text-brand">
                  {product.shop.name}
                </Link>
              ) : (
                "—"
              )}
            </td>
            <td className="px-4 py-2.5 text-ink-soft">{product.user?.name ?? "—"}</td>
            <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-ink">{formatCurrency(product.price)}</td>
            <td className="px-4 py-2.5">{stockBadge(Number(product.stock))}</td>
            <td className="px-4 py-2.5 tabular-nums text-ink-soft">{Number(product.sold ?? 0)}</td>
            <td className="px-4 py-2.5 tabular-nums text-muted">{formatDate(product.created_at, false)}</td>
          </tr>
        ))}
      </Table>
    </ModuleShell>
  );
}
