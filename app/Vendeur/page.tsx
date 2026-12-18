"use client";
import { API_URL } from "@/lib/config";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ParallaxProvider } from "react-scroll-parallax";

import AnimatedContainer from "@/app/components/AnimatedContainer";


import Navbar from "@/app/components/Navbar";
import Link from "next/link";
import { Calculator, PackagePlus } from "lucide-react";
import { SellerTabs } from "./SellerShell";
import { monthFr } from "@/lib/format";
interface DashboardData {
  vendeur: {
    id: number;
    name: string;
    email: string;
  };

  produits: number;
  commandes: number;
  chiffre_affaires: number;

  ventes_mensuelles: {
    mois: string;
    ca: number;
  }[];

  commandes_mensuelles: {
    mois: string;
    commandes: number;
  }[];

  top_produits: {
    product_id: number;
    nom: string;
    quantite_vendue: number;
  }[];
}

export default function VendeurDashboard() {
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
          return;
        }

        const response = await fetch(
          `${API_URL}/seller/dashboard`,
          {
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Impossible de charger le dashboard vendeur."
          );
        }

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

  /* =========================================================
     CHARGEMENT
  ========================================================= */

  if (loading) {
    return (
      <ParallaxProvider>
        <main className="relative min-h-screen overflow-hidden bg-page text-ink">


          <div className="relative z-10 flex min-h-screen items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-line border-t-brand" />

              <p className="mt-4 text-sm text-muted">
                Chargement du dashboard vendeur...
              </p>
            </div>
          </div>
        </main>
      </ParallaxProvider>
    );
  }

  /* =========================================================
     ERREUR
  ========================================================= */

  if (error) {
    return (
      <ParallaxProvider>
        <main className="relative min-h-screen overflow-hidden bg-page text-ink">


          <div className="relative z-10 flex min-h-screen items-center justify-center px-4">
            <div className="w-full max-w-md">
              <h1 className="font-display text-2xl font-semibold">Tableau de bord indisponible</h1>
              <p className="mt-2 text-sm text-muted">{error}</p>
            </div>
          </div>
        </main>
      </ParallaxProvider>
    );
  }

  if (!dashboard) {
    return null;
  }

  /* =========================================================
     DASHBOARD
  ========================================================= */

  return (
    <ParallaxProvider>
      <main className="relative min-h-screen overflow-hidden bg-page text-ink">
        <Navbar />
        {/* =====================================================
            CONTENU
        ===================================================== */}
        <div className="relative z-10 px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">

            {/* =================================================
                HEADER
            ================================================= */}
            <AnimatedContainer>
              <div className="mb-10">
                <p className="text-sm font-semibold uppercase tracking-wider text-muted">
                  ShopX • Espace vendeur
                </p>

                <div className="mt-3 flex flex-col justify-between gap-5 md:flex-row md:items-end">
                  <div>
                    <h1 className="text-3xl font-display font-semibold sm:text-4xl lg:text-5xl">
                      Dashboard Vendeur
                    </h1>

                    <p className="mt-3 text-muted">
                      Bienvenue,{" "}
                      <span className="font-semibold text-ink">
                        {dashboard.vendeur.name}
                      </span>
                      .
                    </p>

                    <p className="mt-1 text-sm text-muted">
                      {dashboard.vendeur.email}
                    </p>
                  </div>

                  <div className="rounded-md border border-brand/25 bg-brand/10 px-5 py-3">
                    <span className="text-xs uppercase tracking-wider text-muted">
                      Statut
                    </span>

                    <div className="mt-1 flex items-center gap-2">

                      <span className="text-sm font-semibold text-brand">
                        Vendeur actif
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedContainer>

            {/* Onglets de l'espace vendeur et actions fréquentes */}
            <div className="mb-8 flex flex-wrap items-start justify-between gap-3">
              <SellerTabs />
              <div className="flex flex-wrap gap-2">
                <Link href="/Vendeur/Caisse" className="btn btn-accent">
                  <Calculator size={16} /> Nouvelle vente
                </Link>
                <Link href="/MaBoutique" className="btn btn-secondary">
                  <PackagePlus size={16} /> Ajouter un produit
                </Link>
              </div>
            </div>

            {/* =================================================
                CARTES STATISTIQUES
            ================================================= */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

              {/* Produits */}
              <AnimatedContainer delay={0.05}>
                <div
                  className="
                    group rounded-lg
                    border border-line
                    bg-surface
                    p-6
                    
                    transition-all duration-300
                    
                    hover:border-brand/40
                    hover:bg-surface
                    
                  "
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted">
                        Mes produits
                      </p>

                      <p className="mt-3 text-4xl font-display font-semibold text-ink">
                        {dashboard.produits}
                      </p>
                    </div>

                  </div>

                  <p className="mt-5 text-xs text-muted">
                    Produits actuellement enregistrés
                  </p>
                </div>
              </AnimatedContainer>

              {/* Commandes */}
              <AnimatedContainer delay={0.1}>
                <div
                  className="
                    group rounded-lg
                    border border-line
                    bg-surface
                    p-6
                    
                    transition-all duration-300
                    
                    hover:border-brand/40
                    hover:bg-surface
                    
                  "
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted">
                        Commandes
                      </p>

                      <p className="mt-3 text-4xl font-display font-semibold text-ink">
                        {dashboard.commandes}
                      </p>
                    </div>

                  </div>

                  <p className="mt-5 text-xs text-muted">
                    Commandes contenant vos produits
                  </p>
                </div>
              </AnimatedContainer>

              {/* Chiffre d'affaires */}
              <AnimatedContainer delay={0.15}>
                <div
                  className="
                    group rounded-lg
                    border border-brand/25
                    bg-surface
                    p-6
                    
                    transition-all duration-300
                    
                    hover:border-brand/50
                    hover:bg-surface
                    
                  "
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted">
                        Chiffre d'affaires
                      </p>

                      <p className="mt-3 text-3xl font-display font-semibold text-brand">
                        {dashboard.chiffre_affaires.toLocaleString(
                          "fr-FR"
                        )}{" "}
                        FCFA
                      </p>
                    </div>

                  </div>

                  <p className="mt-5 text-xs text-muted">
                    Chiffre d'affaires total
                  </p>
                </div>
              </AnimatedContainer>
            </div>

            {/* =================================================
                GRAPHIQUES
            ================================================= */}
            <div className="mt-8 grid gap-6 lg:grid-cols-2">

              {/* Ventes */}
              <AnimatedContainer delay={0.2}>
                <div
                  className="
                    rounded-lg
                    border border-line
                    bg-surface
                    p-6
                    
                    transition-all duration-300
                    hover:border-brand/25
                    
                  "
                >
                  <div className="mb-6">
                    <h2 className="text-xl font-bold">
                      Évolution des ventes
                    </h2>

                    <p className="mt-1 text-sm text-muted">
                      Chiffre d'affaires des 6 derniers mois
                    </p>
                  </div>

                  <div className="h-[320px] w-full">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <BarChart
                        data={dashboard.ventes_mensuelles.map((m) => ({ ...m, mois: monthFr(m.mois) }))}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="var(--line)"
                        />

                        <XAxis
                          dataKey="mois"
                          stroke="var(--muted)"
                          tickLine={false}
                          axisLine={false}
                        />

                        <YAxis
                          stroke="var(--muted)"
                          tickLine={false}
                          axisLine={false}
                        />

                        <Tooltip
                          contentStyle={{
                            backgroundColor: "var(--surface)",
                            border:
                              "1px solid var(--line)",
                            borderRadius: "12px",
                            color: "#fff",
                          }}
                          formatter={(value) => [
                            `${Number(
                              value
                            ).toLocaleString(
                              "fr-FR"
                            )} FCFA`,
                            "CA",
                          ]}
                        />

                        <Bar
                          dataKey="ca"
                          fill="var(--brand)"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </AnimatedContainer>

              {/* Commandes */}
              <AnimatedContainer delay={0.25}>
                <div
                  className="
                    rounded-lg
                    border border-line
                    bg-surface
                    p-6
                    
                    transition-all duration-300
                    hover:border-brand/25
                    
                  "
                >
                  <div className="mb-6">
                    <h2 className="text-xl font-bold">
                      Évolution des commandes
                    </h2>

                    <p className="mt-1 text-sm text-muted">
                      Nombre de commandes des 6 derniers mois
                    </p>
                  </div>

                  <div className="h-[320px] w-full">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <LineChart
                        data={dashboard.commandes_mensuelles.map((m) => ({ ...m, mois: monthFr(m.mois) }))}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="var(--line)"
                        />

                        <XAxis
                          dataKey="mois"
                          stroke="var(--muted)"
                          tickLine={false}
                          axisLine={false}
                        />

                        <YAxis
                          stroke="var(--muted)"
                          tickLine={false}
                          axisLine={false}
                          allowDecimals={false}
                        />

                        <Tooltip
                          contentStyle={{
                            backgroundColor: "var(--surface)",
                            border:
                              "1px solid var(--line)",
                            borderRadius: "12px",
                            color: "#fff",
                          }}
                          formatter={(value) => [
                            value,
                            "Commandes",
                          ]}
                        />

                        <Line
                          type="monotone"
                          dataKey="commandes"
                          stroke="var(--brand)"
                          strokeWidth={3}
                          dot={{
                            r: 4,
                            fill: "var(--brand)",
                          }}
                          activeDot={{
                            r: 7,
                          }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </AnimatedContainer>
            </div>

            {/* =================================================
                TOP PRODUITS
            ================================================= */}
            <AnimatedContainer delay={0.3}>
              <div
                className="
                  mt-8 rounded-lg
                  border border-line
                  bg-surface
                  p-6
                  
                  transition-all duration-300
                  hover:border-brand/25
                "
              >
                <div className="mb-6">
                  <h2 className="text-xl font-bold">
                    Produits les plus vendus
                  </h2>

                  <p className="mt-1 text-sm text-muted">
                    Vos 5 produits ayant enregistré le
                    plus de ventes
                  </p>
                </div>

                {dashboard.top_produits.length === 0 ? (
                  <div className="rounded-md border border-dashed border-line py-12 text-center">

                    <p className="mt-4 text-sm text-muted">
                      Vous n'avez pas encore enregistré
                      de ventes.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {dashboard.top_produits.map(
                      (product, index) => (
                        <div
                          key={product.product_id}
                          className="
                            flex items-center
                            justify-between
                            rounded-md
                            border border-line
                            bg-surface-2
                            px-4 py-4
                            transition-all
                            hover:border-brand/25
                            hover:bg-brand/5
                          "
                        >
                          <div className="flex min-w-0 items-center gap-4">
                            <div
                              className="
                                flex h-10 w-10
                                shrink-0
                                items-center
                                justify-center
                                rounded-full
                                border border-brand/20
                                bg-brand/10
                                font-bold
                                text-brand
                              "
                            >
                              {index + 1}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate font-semibold text-ink">
                                {product.nom}
                              </p>

                              <p className="mt-1 text-xs text-muted">
                                Produit #
                                {product.product_id}
                              </p>
                            </div>
                          </div>

                          <div className="ml-4 shrink-0 text-right">
                            <p className="font-bold text-brand">
                              {product.quantite_vendue}
                            </p>

                            <p className="text-xs text-muted">
                              vendu
                              {product.quantite_vendue >
                              1
                                ? "s"
                                : ""}
                            </p>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            </AnimatedContainer>

            {/* =================================================
                INFORMATIONS VENDEUR
            ================================================= */}
            <AnimatedContainer delay={0.35}>
              <div
                className="
                  mt-8 rounded-lg
                  border border-line
                  bg-surface
                  p-6
                  
                "
              >
                <h2 className="text-xl font-bold">
                  Informations vendeur
                </h2>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div
                    className="
                      rounded-md
                      border border-line
                      bg-surface-2
                      p-4
                    "
                  >
                    <p className="text-xs uppercase tracking-wider text-muted">
                      Nom
                    </p>

                    <p className="mt-2 font-semibold text-ink">
                      {dashboard.vendeur.name}
                    </p>
                  </div>

                  <div
                    className="
                      rounded-md
                      border border-line
                      bg-surface-2
                      p-4
                    "
                  >
                    <p className="text-xs uppercase tracking-wider text-muted">
                      Email
                    </p>

                    <p className="mt-2 break-all font-semibold text-ink">
                      {dashboard.vendeur.email}
                    </p>
                  </div>
                </div>
              </div>
            </AnimatedContainer>

          </div>
        </div>
      </main>
    </ParallaxProvider>
  );
}
