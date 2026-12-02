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


import Navbar from "@/app/components/Navbar";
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
}

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] =
    useState<DashboardData | null>(null);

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

        <GmailSenderCard />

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

            <div className="grid gap-4 sm:grid-cols-3">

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

            </div>
          </section>
        </AnimatedContainer>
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