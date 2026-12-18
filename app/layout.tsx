import "./globals.css";

import type { Metadata } from "next";

import { Bricolage_Grotesque, DM_Sans } from "next/font/google";

import { AuthProvider } from "@/app/context/AuthContext";
import { ThemeProvider } from "@/app/context/ThemeContext";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import { MobileTabBar } from "@/components/MobileTabBar";
import { SITE_URL } from "@/lib/seo";

/*
 * Applique le thème sauvegardé AVANT le premier affichage
 * (évite un flash clair → sombre). Voir la doc Next :
 * node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md
 */
const heading = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const body = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "ShopX — Achetez et vendez simplement",
  description:
    "ShopX : la marketplace pour découvrir des produits et ouvrir votre boutique en ligne.",
  openGraph: {
    type: "website",
    siteName: "ShopX",
    locale: "fr_FR",
    title: "ShopX — Achetez et vendez simplement",
    description: "Comparez les produits des boutiques près de chez vous et commandez en ligne.",
  },
  twitter: { card: "summary" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      data-theme="light"
      className={`${heading.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AuthProvider>
          <ThemeProvider>
            {children}
            <MobileTabBar />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
