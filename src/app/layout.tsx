import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SafeCampus TN - Sécurité étudiante en Tunisie",
  description: "Application de sécurité et d'entraide pour étudiantes tunisiennes. Partage de trajet, bouton SOS, carte collaborative et mise en relation.",
  keywords: "sécurité étudiante, Tunisie, campus, SOS, trajet sécurisé",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      </head>
      <body className={`${geist.variable}`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
