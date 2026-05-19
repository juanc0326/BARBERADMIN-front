"use client";

import { useEffect, useState } from "react";

interface Barbero { id: number; name: string; }
interface Servicio { id: number; nombre: string; precio: number; }
interface Cita { id: number; clienteNombre: string; barbero: string; servicio: string; fechaHora: string; estado?: string; }

const API = "http://https://barberadmin-back-production.up.railway.app";

function generarSlots() {
  const slots: string[] = [];
  for (let h = 7; h < 20; h++) {
    for (const m of [0, 30]) {
      slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    }
  }
  return slots;
}
const SLOTS = generarSlots();

function formatFecha(fecha: Date) {
  return fecha.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
function formatHora(fechaHora: string) {
  const d = new Date(fechaHora);
  return d.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
}
function getSlotDeCita(fechaHora: string) {
  const d = new Date(fechaHora);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
function fechaHoraISO(fecha: Date, slot: string) {
  const [h, m] = slot.split(":");
  const d = new Date(fecha);
  d.setHours(parseInt(h), parseInt(m), 0, 0);
  return d.toISOString();
}
function getColorEstado(estado?: string) {
  if (estado === "completada") return { bg: "#dcfce7", color: "#16a34a" };
  if (estado === "cancelada") return { bg: "#fee2e2", color: "#ef4444" };
  if (estado === "bloqueado") return { bg: "#f3f4f6", color: "#6b7280" };
  return { bg: "#f3e8ff", color: "#a855f7" };
}

function PantallaAuth({ onLogin }: { onLogin: (token: string, nombre: string) => void }) {
  const [modo, setModo] = useState<"login" | "registro">("login");
  const [telefono, setTelefono] = useState("");
  const [nombre, setNombre] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!telefono.trim()) { setError("Ingresa tu número de teléfono"); return; }
    if (modo === "registro" && !nombre.trim()) { setError("Ingresa tu nombre"); return; }
    setCargando(true);
    setError("");
    try {
      const endpoint = modo === "login" ? "/auth/login-cliente" : "/auth/registro-cliente";
      const body = modo === "login" ? { telefono } : { telefono, name: nombre };
      const res = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || "Error al conectar"); return; }
      // No guardamos en localStorage — sesión solo en memoria
      onLogin(data.access_token, modo === "registro" ? nombre : data.name || telefono);
    } catch {
      setError("Error de conexión con el servidor");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ background: "white", borderRadius: "20px", padding: "40px", width: "100%", maxWidth: "400px", margin: "0 16px", boxShadow: "0 24px 60px rgba(0,0,0,0.4)" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "36px", marginBottom: "8px" }}>✂️</div>
          <div style={{ fontSize: "24px", fontWeight: "800", color: "#0f172a" }}>BarberAdmin</div>
          <div style={{ fontSize: "14px", color: "#64748b", marginTop: "4px" }}>Portal del Cliente</div>
        </div>

        <div style={{ display: "flex", background: "#f1f5f9", borderRadius: "10px", padding: "4px", marginBottom: "24px" }}>
          {(["login", "registro"] as const).map(m => (
            <button key={m} onClick={() => { setModo(m); setError(""); }}
              style={{ flex: 1, padding: "8px", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "14px", fontWeight: "600", background: modo === m ? "white" : "transparent", color: modo === m ? "#0f172a" : "#64748b", boxShadow: modo === m ? "0 1px 3px rgba(0,0,0,0.1)" : "none", transition: "all 0.2s" }}>
              {m === "login" ? "Ingresar" : "Registrarse"}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {modo === "registro" && (
            <input placeholder="Tu nombre completo" value={nombre} onChange={e => setNombre(e.target.value)}
              style={{ border: "1px solid #e2e8f0", borderRadius: "10px", padding: "12px 16px", fontSize: "15px", outline: "none" }} />
          )}
          <input placeholder="Número de teléfono" type="tel" value={telefono} 
  onChange={e => setTelefono(e.target.value.replace(/\D/g, '').slice(0, 10))}
  maxLength={10}
            style={{ border: "1px solid #e2e8f0", borderRadius: "10px", padding: "12px 16px", fontSize: "15px", outline: "none" }} />

          {error && <div style={{ color: "#ef4444", fontSize: "13px", textAlign: "center" }}>{error}</div>}

          <button onClick={handleSubmit} disabled={cargando}
            style={{ background: "#2563eb", color: "white", border: "none", borderRadius: "10px", padding: "14px", fontSize: "15px", fontWeight: "700", cursor: "pointer", marginTop: "8px" }}>
            {cargando ? "Cargando..." : modo === "login" ? "Ingresar" : "Crear cuenta"}
          </button>

          <button onClick={() => window.location.href = "/login"}
            style={{ background: "none", border: "none", color: "#64748b", fontSize: "13px", cursor: "pointer", textDecoration: "underline" }}>
            Volver al login del staff
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ClientePage() {
  const [token, setToken] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [barberos, setBarberos] = useState<Barbero[]>([]);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [fecha, setFecha] = useState(new Date());
  const [tab, setTab] = useState<"agendar" | "miscitas">("agendar");
  const [barberoSeleccionado, setBarberoSeleccionado] = useState<Barbero | null>(null);
  const [servicioSeleccionado, setServicioSeleccionado] = useState<Servicio | null>(null);
  const [slotSeleccionado, setSlotSeleccionado] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [citasDelServidor, setCitasDelServidor] = useState<Cita[]>([]);

  // No carga token del localStorage — siempre pide login
  useEffect(() => {}, []);

  useEffect(() => {
    if (!token) return;
    fetch(`${API}/barberos`).then(r => r.json()).then(d => { if (Array.isArray(d)) { setBarberos(d); setBarberoSeleccionado(d[0] || null); } });
    fetch(`${API}/servicios`).then(r => r.json()).then(d => { if (Array.isArray(d)) { setServicios(d); setServicioSeleccionado(d[0] || null); } });
  }, [token]);

  useEffect(() => {
    if (!token) return;
    fetch(`${API}/citas`).then(r => r.json()).then(d => { if (Array.isArray(d)) setCitasDelServidor(d); });
  }, [token, fecha]);

  const citasDelDia = citasDelServidor.filter(c => new Date(c.fechaHora).toDateString() === fecha.toDateString());

  const getCitaEnSlot = (barberoName: string, slot: string) => {
    return citasDelDia.find(c => {
      const slotCita = getSlotDeCita(c.fechaHora);
      const idxSlot = SLOTS.indexOf(slot);
      const idxCita = SLOTS.indexOf(slotCita);
      return c.barbero === barberoName && idxSlot >= idxCita && idxSlot < idxCita + 1;
    });
  };

  const misCitas = citasDelServidor.filter(c => c.clienteNombre === nombre);

  const guardarCita = async () => {
    if (!barberoSeleccionado || !servicioSeleccionado || !slotSeleccionado) return;
    setGuardando(true);
    try {
      const res = await fetch(`${API}/citas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clienteNombre: nombre,
          clienteTelefono: "",
          barbero: barberoSeleccionado.name,
          servicio: servicioSeleccionado.nombre,
          fechaHora: fechaHoraISO(fecha, slotSeleccionado),
          estado: "pendiente",
        }),
      });
      if (res.ok) {
        setSlotSeleccionado(null);
        const data = await fetch(`${API}/citas`).then(r => r.json());
        if (Array.isArray(data)) setCitasDelServidor(data);
        alert("Cita agendada con exito!");
      }
    } finally { setGuardando(false); }
  };

  const cancelarCita = async (id: number) => {
    if (!confirm("Cancelar esta cita?")) return;
    await fetch(`${API}/citas/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: "cancelada" }),
    });
    const data = await fetch(`${API}/citas`).then(r => r.json());
    if (Array.isArray(data)) setCitasDelServidor(data);
  };

  const logout = () => { setToken(null); setNombre(""); };

  const cambiarFecha = (dias: number) => {
    const n = new Date(fecha);
    n.setDate(n.getDate() + dias);
    setFecha(n);
  };

  if (!token) return <PantallaAuth onLogin={(t, n) => { setToken(t); setNombre(n); }} />;

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8fafc", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ background: "#0f172a", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: "20px", fontWeight: "800", color: "white" }}>✂️ BarberAdmin</span>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: "700", fontSize: "14px" }}>
            {nombre.charAt(0).toUpperCase()}
          </div>
          <span style={{ color: "white", fontWeight: "600", fontSize: "14px" }}>{nombre}</span>
          <button onClick={logout} style={{ background: "none", border: "1px solid #475569", borderRadius: "8px", padding: "6px 12px", cursor: "pointer", color: "#94a3b8", fontSize: "13px" }}>
            Salir
          </button>
        </div>
      </div>

      <div style={{ background: "white", borderBottom: "1px solid #e2e8f0", padding: "0 24px", display: "flex" }}>
        {(["agendar", "miscitas"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: "14px 20px", border: "none", background: "none", cursor: "pointer", fontSize: "14px", fontWeight: "600", color: tab === t ? "#2563eb" : "#94a3b8", borderBottom: tab === t ? "2px solid #2563eb" : "2px solid transparent", marginBottom: "-1px" }}>
            {t === "agendar" ? "Agendar Cita" : "Mis Citas"}
          </button>
        ))}
      </div>

      {tab === "agendar" && (
        <div style={{ padding: "24px", maxWidth: "900px", margin: "0 auto" }}>
          <div style={{ marginBottom: "20px" }}>
            <div style={{ fontSize: "13px", fontWeight: "700", color: "#64748b", marginBottom: "10px", textTransform: "uppercase" }}>Elige tu barbero</div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {barberos.map(b => (
                <button key={b.id} onClick={() => { setBarberoSeleccionado(b); setSlotSeleccionado(null); }}
                  style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 16px", border: `2px solid ${barberoSeleccionado?.id === b.id ? "#2563eb" : "#e2e8f0"}`, borderRadius: "10px", background: barberoSeleccionado?.id === b.id ? "#eff6ff" : "white", cursor: "pointer" }}>
                  <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#0f172a", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: "700", fontSize: "13px" }}>
                    {b.name.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ fontWeight: "600", color: barberoSeleccionado?.id === b.id ? "#2563eb" : "#1e293b", fontSize: "14px" }}>{b.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <div style={{ fontSize: "13px", fontWeight: "700", color: "#64748b", marginBottom: "10px", textTransform: "uppercase" }}>Elige el servicio</div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {servicios.map(s => (
                <button key={s.id} onClick={() => setServicioSeleccionado(s)}
                  style={{ padding: "10px 16px", border: `2px solid ${servicioSeleccionado?.id === s.id ? "#2563eb" : "#e2e8f0"}`, borderRadius: "10px", background: servicioSeleccionado?.id === s.id ? "#eff6ff" : "white", cursor: "pointer" }}>
                  <div style={{ fontWeight: "600", color: servicioSeleccionado?.id === s.id ? "#2563eb" : "#1e293b", fontSize: "14px" }}>{s.nombre}</div>
                  <div style={{ fontSize: "12px", color: "#16a34a", fontWeight: "700", marginTop: "2px" }}>
                    {new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(s.precio)}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
            <button onClick={() => cambiarFecha(-1)} style={{ border: "1px solid #e2e8f0", background: "white", borderRadius: "8px", padding: "6px 12px", cursor: "pointer" }}>{"<"}</button>
            <span style={{ fontWeight: "700", color: "#1e293b", fontSize: "15px", textTransform: "capitalize" }}>{formatFecha(fecha)}</span>
            <button onClick={() => cambiarFecha(1)} style={{ border: "1px solid #e2e8f0", background: "white", borderRadius: "8px", padding: "6px 12px", cursor: "pointer" }}>{">"}</button>
            <button onClick={() => setFecha(new Date())} style={{ border: "1px solid #e2e8f0", background: "white", borderRadius: "8px", padding: "6px 10px", cursor: "pointer", fontSize: "12px", color: "#2563eb", fontWeight: "600" }}>Hoy</button>
          </div>

          <div style={{ display: "flex", gap: "16px", marginBottom: "16px", flexWrap: "wrap" }}>
            {[
              { color: "#e0f2fe", border: "#0ea5e9", label: "Disponible" },
              { color: "#f3e8ff", border: "#a855f7", label: "Ocupado" },
              { color: "#f3f4f6", border: "#6b7280", label: "Bloqueado" },
              { color: "#dcfce7", border: "#22c55e", label: "Seleccionado" },
            ].map(({ color, border, label }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#64748b" }}>
                <div style={{ width: "12px", height: "12px", borderRadius: "3px", background: color, border: `1.5px solid ${border}` }} />
                {label}
              </div>
            ))}
          </div>

          {barberoSeleccionado && (
            <div style={{ background: "white", borderRadius: "12px", border: "1px solid #e2e8f0", overflow: "hidden" }}>
              <div style={{ display: "grid", gridTemplateColumns: "60px 1fr", borderBottom: "1px solid #e2e8f0", padding: "10px 16px", background: "#f8fafc" }}>
                <div style={{ fontSize: "12px", color: "#64748b", fontWeight: "600" }}>Hora</div>
                <div style={{ fontSize: "13px", fontWeight: "700", color: "#1e293b" }}>{barberoSeleccionado.name}</div>
              </div>
              <div style={{ maxHeight: "400px", overflowY: "auto" }}>
                {SLOTS.map(slot => {
                  const cita = getCitaEnSlot(barberoSeleccionado.name, slot);
                  const ocupado = !!cita;
                  const bloqueado = cita?.estado === "bloqueado";
                  const esSeleccionado = slotSeleccionado === slot;
                  let bg = "white";
                  let label = "";
                  if (bloqueado) { bg = "#f3f4f6"; label = "No disponible"; }
                  else if (ocupado) { bg = "#faf5ff"; label = cita?.clienteNombre || "Ocupado"; }
                  else if (esSeleccionado) { bg = "#dcfce7"; label = "Seleccionado"; }
                  return (
                    <div key={slot} onClick={() => { if (!ocupado) setSlotSeleccionado(esSeleccionado ? null : slot); }}
                      style={{ display: "grid", gridTemplateColumns: "60px 1fr", padding: "10px 16px", borderBottom: "1px solid #f1f5f9", background: bg, cursor: ocupado ? "not-allowed" : "pointer", transition: "all 0.15s" }}
                      onMouseEnter={e => { if (!ocupado && !esSeleccionado) e.currentTarget.style.background = "#e0f2fe"; }}
                      onMouseLeave={e => { if (!ocupado && !esSeleccionado) e.currentTarget.style.background = "white"; }}>
                      <div style={{ fontSize: "12px", color: "#64748b", fontWeight: "600", alignSelf: "center" }}>{slot}</div>
                      <div style={{ fontSize: "13px", color: ocupado ? (bloqueado ? "#6b7280" : "#a855f7") : (esSeleccionado ? "#16a34a" : "#94a3b8"), fontWeight: ocupado || esSeleccionado ? "600" : "400" }}>
                        {label || "Disponible"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {slotSeleccionado && (
            <div style={{ marginTop: "20px", background: "white", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: "15px", fontWeight: "700", color: "#1e293b" }}>Confirmar cita</div>
                <div style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>
                  {barberoSeleccionado?.name} · {servicioSeleccionado?.nombre} · {slotSeleccionado} · {formatFecha(fecha)}
                </div>
              </div>
              <button onClick={guardarCita} disabled={guardando}
                style={{ background: "#2563eb", color: "white", border: "none", borderRadius: "10px", padding: "12px 24px", cursor: "pointer", fontSize: "14px", fontWeight: "700" }}>
                {guardando ? "Agendando..." : "Confirmar"}
              </button>
            </div>
          )}
        </div>
      )}

      {tab === "miscitas" && (
        <div style={{ padding: "24px", maxWidth: "700px", margin: "0 auto" }}>
          <div style={{ fontSize: "18px", fontWeight: "700", color: "#1e293b", marginBottom: "16px" }}>Mis Citas</div>
          {misCitas.length === 0 ? (
            <div style={{ background: "white", borderRadius: "12px", padding: "48px", textAlign: "center", color: "#94a3b8", border: "1px solid #e2e8f0" }}>
              No tienes citas agendadas
            </div>
          ) : misCitas.sort((a, b) => new Date(b.fechaHora).getTime() - new Date(a.fechaHora).getTime()).map(cita => {
            const { bg, color } = getColorEstado(cita.estado);
            return (
              <div key={cita.id} style={{ background: "white", borderRadius: "12px", padding: "16px 20px", border: "1px solid #e2e8f0", marginBottom: "10px", display: "flex", alignItems: "center", gap: "16px" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: "700", fontSize: "15px", color: "#1e293b" }}>{cita.servicio}</div>
                  <div style={{ fontSize: "13px", color: "#64748b", marginTop: "2px" }}>
                    {cita.barbero} · {new Date(cita.fechaHora).toLocaleDateString("es-CO", { day: "numeric", month: "short" })} · {formatHora(cita.fechaHora)}
                  </div>
                </div>
                <span style={{ background: bg, color, fontSize: "12px", fontWeight: "600", padding: "4px 12px", borderRadius: "999px" }}>
                  {cita.estado || "pendiente"}
                </span>
                {cita.estado === "pendiente" && (
                  <button onClick={() => cancelarCita(cita.id)}
                    style={{ background: "#fee2e2", color: "#ef4444", border: "none", borderRadius: "8px", padding: "6px 12px", cursor: "pointer", fontSize: "13px", fontWeight: "600" }}>
                    Cancelar
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}