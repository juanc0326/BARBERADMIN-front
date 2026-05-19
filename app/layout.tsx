import { AuthProvider } from "@/context/AuthContext";
import "bootstrap/dist/css/bootstrap.min.css";
import 'bootstrap-icons/font/bootstrap-icons.css'
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BarberAdmin",
  description: "Gestión inteligente para barberías modernas.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
        </body>
    </html>
  );
}