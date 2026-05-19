"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("http://https://barberadmin-back-production.up.railway.app/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.access_token) {
        await login(data.access_token);
      } else {
        alert("Credenciales inválidas.");
      }
    } catch {
      alert("Error al conectar con el servidor.");
    }
  };

  return (
    <div className="container-fluid vh-100 d-flex justify-content-center align-items-center bg-light">
      <div className="row shadow rounded bg-white overflow-hidden" style={{ width: "90%", maxWidth: "900px" }}>
        <div className="col-md-6 d-none d-md-block p-0">
          <div className="h-100" style={{
            backgroundImage: `url('https://www.clubdecaballeros.co/wp-content/uploads/2022/04/DSC_0235.jpg')`,
            backgroundSize: "cover", backgroundPosition: "center",
          }} />
        </div>
        <div className="col-md-6 p-4">
          <h2 className="text-center text-primary fw-bold mb-2">BarberAdmin</h2>
          <p className="text-center text-secondary">Gestión inteligente para barberías modernas.</p>
          <div className="mt-4">
            <div className="floating-input">
              <input type="email" id="loginEmail" placeholder=" " value={email}
                onChange={e => setEmail(e.target.value)} required />
              <label htmlFor="loginEmail">Email</label>
            </div>
            <div className="floating-input">
              <input type="password" id="loginPassword" placeholder=" " value={password}
                onChange={e => setPassword(e.target.value)} required />
              <label htmlFor="loginPassword">Contraseña</label>
            </div>
            <div className="d-grid">
              <button onClick={handleSubmit} className="btn btn-primary">
                Iniciar Sesión
              </button>
            </div>

            {/* Botón Cliente */}
            <div className="d-grid mt-2">
              <button onClick={() => window.location.href = "/cliente"}
                style={{ background: "white", border: "2px solid #1d4ed8", color: "#1d4ed8", borderRadius: "8px", padding: "10px", fontWeight: "600", cursor: "pointer", fontSize: "14px" }}>
                Soy Cliente →
              </button>
            </div>
          </div>
          <p className="text-center mt-3">
            ¿No tienes una cuenta? <a href="/register" className="text-primary">Regístrate aquí</a>
          </p>
        </div>
      </div>
    </div>
  );
}