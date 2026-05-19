"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout, isAuthenticated, loading } = useAuth();

  if (loading) return null;
  if (!isAuthenticated) return null;

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light shadow-sm py-3">
      <div className="container position-relative d-flex align-items-center">

        {/* Izquierda - Logo */}
        <Link className="navbar-brand text-primary fw-bold" href="/home">
          <i className="bi bi-scissors"></i> BarberAdmin
        </Link>

        {/* Centro - Rol */}
        <div className="position-absolute top-50 start-50 translate-middle">
          <span
            className="text-secondary fst-italic"
            style={{ letterSpacing: "1px", fontSize: "0.95rem" }}
          >
            {user?.role}
          </span>
        </div>

        {/* Derecha - Logout */}
        <div className="ms-auto">
          <button
            className="nav-link btn btn-link text-danger fw-semibold"
            onClick={logout}
          >
            <i className="bi bi-box-arrow-right me-1"></i>
            Cerrar Sesión
          </button>
        </div>

      </div>
    </nav>
  );
}