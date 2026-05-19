"use client";

import { useEffect, useState } from "react";

interface Cita {
  id: number;
  clienteNombre: string;
  clienteTelefono: string;
  barbero: string;
  servicio: string;
  fechaHora: string;
  estado?: string;
  precio?: number | null;
  ganancia?: number | null;
}

function formatHora(fechaHora: string) {
  const d = new Date(fechaHora);
  return d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
}

function formatFecha(fecha: Date) {
  return fecha.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function formatPesos(n: number) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
}

function getColorEstado(estado?: string) {
  if (estado === 'completada') return { bg: '#dcfce7', color: '#16a34a' };
  if (estado === 'cancelada') return { bg: '#fee2e2', color: '#ef4444' };
  return { bg: '#f3e8ff', color: '#a855f7' };
}

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [fecha, setFecha] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { window.location.href = "/login"; return; }

    fetch("http://https://barberadmin-back-production.up.railway.app/users/profile", {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then(res => {
      if (!res.ok) { localStorage.removeItem("token"); window.location.href = "/login"; return null; }
      return res.json();
    })
    .then(data => {
      if (!data) return;
      setUser(data);
      setLoading(false);
    })
    .catch(() => { window.location.href = "/login"; });
  }, []);

  useEffect(() => {
    if (!user) return;
    fetch("http://https://barberadmin-back-production.up.railway.app/citas")
      .then(res => res.json())
      .then(data => setCitas(Array.isArray(data) ? data : []))
      .catch(() => setCitas([]));
  }, [user]);

  const cambiarFecha = (dias: number) => {
    const nueva = new Date(fecha);
    nueva.setDate(nueva.getDate() + dias);
    setFecha(nueva);
  };

  const citasDelDia = citas.filter(c => {
    const d = new Date(c.fechaHora);
    return c.barbero === user?.name && c.estado !== 'bloqueado' && d.toDateString() === fecha.toDateString();
  }).sort((a, b) => new Date(a.fechaHora).getTime() - new Date(b.fechaHora).getTime());

  const completadas = citasDelDia.filter(c => c.estado === 'completada');
  const pendientes = citasDelDia.filter(c => c.estado === 'pendiente').length;
  const totalGanancia = completadas.reduce((sum, c) => sum + (Number(c.ganancia) || 0), 0);

  // Servicios agrupados
  const serviciosAgrupados = completadas.reduce((acc, c) => {
    acc[c.servicio] = (acc[c.servicio] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#94a3b8' }}>Cargando...</p>
    </div>
  );

  if (!user) return null;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e2e8f0', padding: '14px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '22px', fontWeight: '800', color: '#1e293b' }}>✂️ BarberAdmin</span>
          <span style={{ background: '#dbeafe', color: '#1d4ed8', fontSize: '11px', fontWeight: '700', padding: '2px 8px', borderRadius: '999px' }}>BARBERO</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '15px' }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <span style={{ fontWeight: '600', color: '#1e293b' }}>{user.name}</span>
          <button onClick={() => { localStorage.removeItem("token"); window.location.href = "/login"; }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '14px', fontWeight: '600' }}>
            ⇥ Salir
          </button>
        </div>
      </div>

      <div style={{ padding: '28px', maxWidth: '700px', margin: '0 auto' }}>

        {/* Navegación fecha */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
          <button onClick={() => cambiarFecha(-1)} style={{ border: '1px solid #e2e8f0', background: 'white', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '16px' }}>‹</button>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', textTransform: 'capitalize' }}>{formatFecha(fecha)}</div>
          </div>
          <button onClick={() => cambiarFecha(1)} style={{ border: '1px solid #e2e8f0', background: 'white', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '16px' }}>›</button>
          <button onClick={() => setFecha(new Date())} style={{ border: '1px solid #e2e8f0', background: 'white', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '13px', color: '#2563eb', fontWeight: '600' }}>Hoy</button>
        </div>

        {/* Resumen del día */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '16px' }}>
          <div style={{ background: 'white', borderRadius: '12px', padding: '16px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#1e293b' }}>{citasDelDia.length}</div>
            <div style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '500' }}>Total citas</div>
          </div>
          <div style={{ background: 'white', borderRadius: '12px', padding: '16px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#16a34a' }}>{completadas.length}</div>
            <div style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '500' }}>Completadas</div>
          </div>
          <div style={{ background: 'white', borderRadius: '12px', padding: '16px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#a855f7' }}>{pendientes}</div>
            <div style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '500' }}>Pendientes</div>
          </div>
        </div>

        {/* Ganancia del día */}
        {completadas.length > 0 && (
          <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', borderRadius: '12px', padding: '20px 24px', marginBottom: '16px', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' }}>Mi ganancia del día</div>
              <div style={{ fontSize: '28px', fontWeight: '900', marginTop: '4px', color: '#22c55e' }}>{formatPesos(totalGanancia)}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>Servicios</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
                {Object.entries(serviciosAgrupados).map(([nombre, cantidad]) => (
                  <div key={nombre} style={{ fontSize: '13px', color: 'white', fontWeight: '600' }}>
                    {cantidad}x {nombre}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Lista de citas */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {citasDelDia.length === 0 ? (
            <div style={{ background: 'white', borderRadius: '12px', padding: '48px', textAlign: 'center', color: '#94a3b8', border: '1px solid #e2e8f0' }}>
              No tienes citas para este día
            </div>
          ) : citasDelDia.map(cita => {
            const { bg, color } = getColorEstado(cita.estado);
            return (
              <div key={cita.id} style={{ background: 'white', borderRadius: '12px', padding: '16px 20px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div style={{ fontSize: '20px', fontWeight: '800', color: '#2563eb', minWidth: '56px', textAlign: 'center' }}>
                  {formatHora(cita.fechaHora)}
                </div>
                <div style={{ width: '1px', height: '40px', background: '#e2e8f0' }} />
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#0ea5e9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '16px', flexShrink: 0 }}>
                  {cita.clienteNombre.charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '700', fontSize: '15px', color: '#1e293b' }}>{cita.clienteNombre}</div>
                  <div style={{ fontSize: '13px', color: '#64748b' }}>{cita.servicio} {cita.clienteTelefono && `· ${cita.clienteTelefono}`}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                  <span style={{ background: bg, color, fontSize: '12px', fontWeight: '600', padding: '4px 12px', borderRadius: '999px' }}>
                    {cita.estado || 'pendiente'}
                  </span>
                  {cita.estado === 'completada' && cita.ganancia && (
                    <span style={{ fontSize: '12px', fontWeight: '700', color: '#16a34a' }}>
                      +{formatPesos(Number(cita.ganancia))}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}