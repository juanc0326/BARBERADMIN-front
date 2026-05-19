"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Register() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("recepcion");
  const [mostrarAdmin, setMostrarAdmin] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    console.log('ROL ENVIADO:', role);

    if (password !== confirmPassword) {
      alert("Las contraseñas no coinciden.");
      return;
    }

    try {
      const res = await fetch("http://https://barberadmin-back-production.up.railway.app/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await res.json();

      if (res.ok) {
        alert("Registro exitoso. Ahora puedes iniciar sesión.");
        router.push("/login");
      } else {
        alert(data.message || "Error en el registro.");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error al conectar con el servidor.");
    }
  };

  const toggleAdmin = () => {
    if (!mostrarAdmin) {
      setMostrarAdmin(true);
      setRole("admin"); // 👈 se selecciona admin automáticamente al abrir
    } else {
      setMostrarAdmin(false);
      setRole("recepcion"); // 👈 vuelve a recepcion al cerrar
    }
  };

  return (
    <div className="container-fluid vh-100 d-flex justify-content-center align-items-center bg-light">
      <div className="row shadow rounded bg-white overflow-hidden" style={{ width: "100%", maxWidth: "450px" }}>
        <div className="p-4 w-100">
          <h2 className="text-center text-primary fw-bold mb-2">BarberAdmin</h2>
          <p className="text-center text-secondary">
            Gestión inteligente para barberías modernas.
          </p>

          <form onSubmit={handleSubmit} className="mt-4">

            <div className="d-flex gap-2 mb-3">
              <button
                type="button"
                onClick={() => { setRole("recepcion"); setMostrarAdmin(false); }}
                className="btn w-50"
                style={{
                  backgroundColor: role === "recepcion" ? "#1d4ed8" : "white",
                  color: role === "recepcion" ? "white" : "#1d4ed8",
                  border: "2px solid #1d4ed8",
                  borderRadius: "8px",
                  fontWeight: "600",
                  transition: "all 0.2s",
                }}
              >
                Recepción
              </button>
             
            </div>

            {mostrarAdmin && (
              <div className="mb-3">
                <button
                  type="button"
                  onClick={() => setRole("admin")}
                  className="btn w-100"
                  style={{
                    backgroundColor: "#92400e",
                    color: "white",
                    border: "2px solid #92400e",
                    borderRadius: "8px",
                    fontWeight: "600",
                  }}
                >
                  ✓ Acceso Administrador seleccionado
                </button>
              </div>
            )}
               
            <div className="floating-input">
              <input type="email" className="form-control" id="email" placeholder=" "
                value={email} onChange={(e) => setEmail(e.target.value)} required />
              <label htmlFor="email">Email</label>
            </div>

            <div className="floating-input">
              <input type="text" className="form-control" id="name" placeholder=" "
                value={name} onChange={(e) => setName(e.target.value)} required />
              <label htmlFor="name">Nombre</label>
            </div>

            <div className="floating-input">
              <input type="password" className="form-control" id="password" placeholder=" "
                value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
              <label htmlFor="password">Contraseña</label>
            </div>

            <div className="floating-input">
              <input type="password" className="form-control" id="confirmPassword" placeholder=" "
                value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} />
              <label htmlFor="confirmPassword">Confirmar Contraseña</label>
            </div>

            <div className="d-grid">
              <button type="submit" className="btn btn-primary">Registrar</button>
            </div>
          </form>

          <p className="text-center mt-3">
            ¿Ya tienes una cuenta?{" "}
            <a href="/login" className="text-primary">Inicia sesión aquí</a>
          </p>

          <div style={{ borderTop: "1px solid #e5e7eb", paddingTop: "12px", textAlign: "center" }}>
            <span
              onClick={toggleAdmin}
              style={{ fontSize: "12px", color: "#9ca3af", cursor: "pointer" }}
            >
              {mostrarAdmin ? "← Volver a roles normales" : "¿Eres administrador? →"}
            </span>
          </div>

        </div>
      </div>
    </div>
  );
}