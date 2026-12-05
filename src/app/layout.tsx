import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jirka Nikkei | Kenji",
  description: "Base de desarrollo de la carta digital interactiva de Jirka Nikkei.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-PE" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
