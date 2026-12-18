"use client";
import { API_URL } from "@/lib/config";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  LineChart,
  Line,
} from "recharts";

import AnimatedContainer from "@/app/components/AnimatedContainer";
import GmailSenderCard from "@/app/components/admin/GmailSenderCard";
import EmailTrackingCard from "@/app/components/admin/EmailTrackingCard";
import AdminOrders from "@/app/components/admin/AdminOrders";
import AdminCatalog from "@/app/components/admin/AdminCatalog";
import AdminShops from "@/app/components/admin/AdminShops";
import AdminUsers from "@/app/components/admin/AdminUsers";
import AdminPayments, {
  type PaymentStats,
} from "@/app/components/admin/AdminPayments";


import Navbar from "@/app/components/Navbar";

/*
|--------------------------------------------------------------------------
| MODULES DU BACK-OFFICE
|--------------------------------------------------------------------------
*/

type ModuleKey =
  | "dashboard"
  | "orders"
  | "catalog"
  | "shops"
  | "users"
  | "payments"
  | "emails";

const MODULES: { key: ModuleKey; label: string; description: string }[] = [
  { key: "dashboard", label: "Tableau de bord", description: "Vue générale de l'activité" },
  { key: "orders", label: "Commandes", description: "Suivi et encaissement" },
  { key: "catalog", label: "Catalogue", description: "Produits et stock" },
  { key: "shops", label: "Boutiques", description: "Boutiques des vendeurs" },
  { key: "users", label: "Clients", description: "Comptes de la plateforme" },
  { key: "payments", label: "Paiement", description: "Modes de paiement" },
  { key: "emails", label: "E-mails", description: "Expéditeur et suivi" },
];
interface VenteMensuelle {
  mois: string;
  ca: number;
}

interface CommandeMensuelle {
  mois: string;
  commandes: number;
}

interface DashboardData {
  clients: number;
  vendeurs: number;
  admins: number;
  produits: number;
  commandes: number;
  chiffre_affaires: number;
  ventes_mensuelles: VenteMensuelle[];
  commandes_mensuelles: CommandeMensuelle[];
  paiements?: PaymentStats;
}

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] =
    useState<DashboardData | null>(null);

  const [activeModule, setActiveModule] =
    useState<ModuleKey>("dashboard");

  // Change à chaque "Voir les commandes à encaisser" pour remonter
  // le module Commandes directement sur ce filtre.
  const [pendingOrdersView, setPendingOrdersView] = useState(0);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Vous devez être connecté.");
          setLoading(false);
          return;
        }

        const response = await fetch(
          `${API_URL}/admin/dashboard`,
          {
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          if (response.status === 403) {
            throw new Error(
              "Accès réservé aux administrateurs."
            );
          }

          if (response.status === 401) {
            throw new Error(
              "Votre session a expiré."
            );
          }

          throw new Error(
            "Impossible de récupérer les statistiques."
          );
        }

        const data: DashboardData =
          await response.json();

        setDashboard(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Une erreur est survenue."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  /*
  |--------------------------------------------------------------------------
  | FORMATAGE DU CHIFFRE D'AFFAIRES
  |--------------------------------------------------------------------------
  */

  const formatCurrency = (value: number) => {
    return (
      new Intl.NumberFormat("fr-FR").format(value) +
      " FCFA"
    );
  };

  /*
  |--------------------------------------------------------------------------
  | CHARGEMENT
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-page text-ink">
        <AnimatedContainer>
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-line border-t-brand" />

            <p className="text-muted">
              Chargement des statistiques...
            </p>
          </div>
        </AnimatedContainer>
      </main>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | ERREUR
  |--------------------------------------------------------------------------
  */

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-page px-6 text-ink">
        <AnimatedContainer>
          <div className="max-w-md">
            <h1 className="font-display text-2xl font-semibold">Accès impossible</h1>
            <p className="mt-2 text-sm text-muted">{error}</p>
            <Link href="/" className="mt-5 inline-flex text-sm font-semibold text-ink underline underline-offset-4 hover:text-brand">
              ← Retour à l'accueil
            </Link>
          </div>
        </AnimatedContainer>
      </main>
    );
  }

  if (!dashboard) {
    return null;
  }

  /*
  |--------------------------------------------------------------------------
  | CARTES STATISTIQUES
  |--------------------------------------------------------------------------
  */

  const stats = [
    {
      title: "Clients",
      value: dashboard.clients,
      icon: "",
      description: "Clients inscrits",
    },
    {
      title: "Vendeurs",
      value: dashboard.vendeurs,
      icon: "",
      description: "Vendeurs inscrits",
    },
    {
      title: "Administrateurs",
      value: dashboard.admins,
      icon: "",
      description: "Administrateurs",
    },
    {
      title: "Produits",
      value: dashboard.produits,
      icon: "",
      description: "Produits disponibles",
    },
    {
      title: "Commandes",
      value: dashboard.commandes,
      icon: "",
      description: "Commandes enregistrées",
    },
    {
      title: "Chiffre d'affaires",
      value: formatCurrency(
        dashboard.chiffre_affaires
      ),
      icon: "",
      description: "Total des ventes",
    },
  ];

  return (
    <main className="min-h-screen bg-page text-ink">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <Navbar />

      {/* =====================================================
          CONTENU
      ===================================================== */}

      <div className="mx-auto max-w-7xl px-6 py-10">

        {/* ===================================================
            TITRE
        =================================================== */}

        <AnimatedContainer delay={0.15}>
          <div className="mb-10">
            <p className="mb-2 text-sm font-medium text-brand">
              Administration
            </p>

            <h1 className="text-3xl font-display font-semibold tracking-tight sm:text-4xl">
              Dashboard Admin
            </h1>

            <p className="mt-2 max-w-2xl text-muted">
              Vue générale de l'activité de votre
              plateforme ShopX.
            </p>
          </div>
        </AnimatedContainer>

        <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">

        {/* ===================================================
            MENU DES MODULES
        =================================================== */}

        <nav
          aria-label="Modules d'administration"
          className="-mx-6 overflow-x-auto px-6 lg:mx-0 lg:overflow-visible lg:px-0"
        >
          <ul className="flex gap-2 lg:sticky lg:top-24 lg:flex-col lg:gap-1">
            {MODULES.map((module) => {
              const active = activeModule === module.key;

              return (
                <li key={module.key} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      // Depuis le menu, Commandes s'ouvre sur "Toutes".
                      if (module.key === "orders") {
                        setPendingOrdersView(0);
                      }
                      setActiveModule(module.key);
                    }}
                    aria-current={active ? "page" : undefined}
                    className={`w-full rounded-md px-3 py-2 text-left transition lg:py-2.5 ${
                      active
                        ? "bg-brand text-on-brand"
                        : "border border-line text-ink-soft hover:border-brand/40 lg:border-transparent lg:hover:bg-surface"
                    }`}
                  >
                    <span className="block whitespace-nowrap text-sm font-semibold">
                      {module.label}
                    </span>
                    <span
                      className={`hidden text-xs lg:block ${
                        active ? "opacity-80" : "text-muted"
                      }`}
                    >
                      {module.description}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="min-w-0">

        {activeModule === "orders" && (
          <AdminOrders
            key={`orders-${pendingOrdersView}`}
            initialFilter={pendingOrdersView > 0 ? "pending" : "all"}
          />
        )}

        {activeModule === "catalog" && <AdminCatalog />}

        {activeModule === "shops" && <AdminShops />}

        {activeModule === "users" && <AdminUsers />}

        {activeModule === "payments" && (
          <AdminPayments
            stats={dashboard.paiements}
            onShowPending={() => {
              setPendingOrdersView((n) => n + 1);
              setActiveModule("orders");
            }}
          />
        )}

        {activeModule === "emails" && (
          <>
            <GmailSenderCard />
            <EmailTrackingCard />
          </>
        )}

        {activeModule === "dashboard" && (
        <>

        {/* ===================================================
            CARTES STATISTIQUES
        =================================================== */}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat, index) => (
            <AnimatedContainer
              key={stat.title}
              delay={0.2 + index * 0.08}
            >
              <div className="group h-full rounded-lg border border-line bg-surface p-6 transition duration-300 hover:border-brand/30 hover:bg-surface">


                <p className="text-sm text-muted">
                  {stat.title}
                </p>

                <p className="mt-2 text-2xl font-display font-semibold tracking-tight text-ink">
                  {stat.value}
                </p>

                <p className="mt-2 text-xs text-muted">
                  {stat.description}
                </p>
              </div>
            </AnimatedContainer>
          ))}
        </div>

        {/* ===================================================
            GRAPHIQUES
        =================================================== */}

        <div className="mt-8 grid gap-6 lg:grid-cols-2">

          {/* =================================================
              CHIFFRE D'AFFAIRES
          ================================================= */}

          <AnimatedContainer delay={0.65}>
            <section className="rounded-lg border border-line bg-surface p-6">

              <div className="mb-6">
                <h2 className="text-xl font-bold">
                  Chiffre d'affaires
                </h2>

                <p className="mt-1 text-sm text-muted">
                  Évolution des ventes sur les 6 derniers mois.
                </p>
              </div>

              <div className="h-[320px] w-full">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <BarChart
                    data={
                      dashboard.ventes_mensuelles
                    }
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--line)"
                    />

                    <XAxis
                      dataKey="mois"
                      stroke="var(--muted)"
                    />

                    <YAxis
                      stroke="var(--muted)"
                      tickFormatter={(value) =>
                        `${value / 1000}k`
                      }
                    />

                    <Tooltip
                      formatter={(value) =>
                        `${Number(value).toLocaleString(
                          "fr-FR"
                        )} FCFA`
                      }
                      contentStyle={{
                        backgroundColor:
                          "var(--surface)",
                        border:
                          "1px solid var(--line)",
                        borderRadius:
                          "12px",
                        color: "#fff",
                      }}
                    />

                    <Bar
                      dataKey="ca"
                      fill="var(--brand)"
                      radius={[
                        6,
                        6,
                        0,
                        0,
                      ]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </AnimatedContainer>

          {/* =================================================
              COMMANDES
          ================================================= */}

          <AnimatedContainer delay={0.75}>
            <section className="rounded-lg border border-line bg-surface p-6">

              <div className="mb-6">
                <h2 className="text-xl font-bold">
                  Commandes
                </h2>

                <p className="mt-1 text-sm text-muted">
                  Évolution des commandes sur les 6 derniers mois.
                </p>
              </div>

              <div className="h-[320px] w-full">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <LineChart
                    data={
                      dashboard.commandes_mensuelles
                    }
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--line)"
                    />

                    <XAxis
                      dataKey="mois"
                      stroke="var(--muted)"
                    />

                    <YAxis
                      stroke="var(--muted)"
                    />

                    <Tooltip
                      formatter={(value) =>
                        `${value} commande(s)`
                      }
                      contentStyle={{
                        backgroundColor:
                          "var(--surface)",
                        border:
                          "1px solid var(--line)",
                        borderRadius:
                          "12px",
                        color: "#fff",
                      }}
                    />

                    <Line
                      type="monotone"
                      dataKey="commandes"
                      stroke="var(--brand)"
                      strokeWidth={3}
                      dot={{
                        r: 5,
                      }}
                      activeDot={{
                        r: 7,
                      }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          </AnimatedContainer>
        </div>

        {/* ===================================================
            RÉSUMÉ
        =================================================== */}

        <AnimatedContainer delay={0.85}>
          <section className="mt-8 rounded-lg border border-line bg-surface p-6">

            <div className="mb-6">
              <h2 className="text-xl font-bold">
                Résumé ShopX
              </h2>

              <p className="mt-1 text-sm text-muted">
                Vue synthétique de votre plateforme.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

              <div className="rounded-md border border-line bg-surface p-5">
                <p className="text-sm text-muted">
                  Utilisateurs
                </p>

                <p className="mt-2 text-2xl font-bold">
                  {dashboard.clients +
                    dashboard.vendeurs +
                    dashboard.admins}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Tous les comptes
                </p>
              </div>

              <div className="rounded-md border border-line bg-surface p-5">
                <p className="text-sm text-muted">
                  Catalogue
                </p>

                <p className="mt-2 text-2xl font-bold">
                  {dashboard.produits}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Produits enregistrés
                </p>
              </div>

              <div className="rounded-md border border-line bg-surface p-5">
                <p className="text-sm text-muted">
                  Ventes
                </p>

                <p className="mt-2 text-2xl font-bold">
                  {formatCurrency(
                    dashboard.chiffre_affaires
                  )}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Chiffre d'affaires total
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveModule("payments")}
                className="rounded-md border border-line bg-surface p-5 text-left transition hover:border-brand/30"
              >
                <p className="text-sm text-muted">
                  Paiements à encaisser
                </p>

                <p className="mt-2 text-2xl font-bold text-brand">
                  {formatCurrency(
                    dashboard.paiements?.a_encaisser ?? 0
                  )}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Encaissé :{" "}
                  {formatCurrency(
                    dashboard.paiements?.encaisse ?? 0
                  )}{" "}
                  →
                </p>
              </button>

            </div>
          </section>
        </AnimatedContainer>

        </>
        )}

        </div>
        </div>
      </div>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <AnimatedContainer delay={0.95}>
        <footer className="border-t border-line px-6 py-8 text-center">
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} ShopX —
            Administration
          </p>
        </footer>
      </AnimatedContainer>
    </main>
  );
}