import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shelfspace — Gestion de bibliothèque personnelle",
  description:
    "Recherchez des livres avec Google Books et gérez votre bibliothèque personnelle : statut de lecture, favoris et notes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
