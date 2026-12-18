"use client";

import { useState } from "react";

import {
  Badge,
  FilterTabs,
  ModuleShell,
  Pagination,
  Table,
  formatDate,
  useAdminList,
  type Paginated,
} from "./adminUi";

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "client" | "vendeur" | "admin";
  orders_count: number;
  is_online: boolean;
  last_seen_at: string | null;
  created_at: string;
}

type Filter = "all" | "client" | "vendeur" | "admin";

interface UsersResponse {
  counts: Record<Filter, number>;
  users: Paginated<AdminUser>;
}

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Tous" },
  { key: "client", label: "Clients" },
  { key: "vendeur", label: "Vendeurs" },
  { key: "admin", label: "Admins" },
];

const ROLES: Record<AdminUser["role"], string> = {
  client: "Client",
  vendeur: "Vendeur",
  admin: "Admin",
};

export default function AdminUsers() {
  const [filter, setFilter] = useState<Filter>("client");

  const list = useAdminList<UsersResponse>(
    "/admin/users",
    { role: filter === "all" ? "" : filter },
    "Impossible de charger les comptes."
  );

  const users = list.data?.users;

  return (
    <ModuleShell
      title="Clients"
      subtitle="Comptes clients, vendeurs et administrateurs."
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
      searchPlaceholder="Nom ou email"
      error={list.error}
      footer={<Pagination meta={users} unit="compte" loading={list.loading} onPage={list.setPage} />}
    >
      <Table
        headers={["Nom", "Email", "Rôle", "Commandes", "Activité", "Inscrit le"]}
        minWidth={780}
        loading={list.loading}
        isEmpty={users?.data.length === 0}
        empty="Aucun compte pour ce filtre."
      >
        {users?.data.map((user) => (
          <tr key={user.id} className="transition hover:bg-page/40">
            <td className="px-4 py-2.5 font-medium text-ink">{user.name}</td>
            <td className="px-4 py-2.5 text-ink-soft">{user.email}</td>
            <td className="px-4 py-2.5 text-ink-soft">{ROLES[user.role] ?? user.role}</td>
            <td className="px-4 py-2.5 tabular-nums text-ink-soft">{user.orders_count}</td>
            <td className="px-4 py-2.5">
              {user.is_online ? (
                <Badge tone="bg-success-soft text-success">En ligne</Badge>
              ) : (
                <span className="text-xs tabular-nums text-muted">
                  {user.last_seen_at ? `Vu le ${formatDate(user.last_seen_at)}` : "Jamais connecté"}
                </span>
              )}
            </td>
            <td className="px-4 py-2.5 tabular-nums text-muted">{formatDate(user.created_at, false)}</td>
          </tr>
        ))}
      </Table>
    </ModuleShell>
  );
}
