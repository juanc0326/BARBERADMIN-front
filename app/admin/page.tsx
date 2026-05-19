'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

interface Barbero {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface Servicio {
  id: number;
  nombre: string;
  precio: number;
  descripcion?: string;
  activo: boolean;
}

const API = 'http://https://barberadmin-back-production.up.railway.app'; // ✅ CORREGIDO

export default function AdminPage() {
  const { logout } = useAuth();
  const [tab, setTab] = useState<'barberos' | 'servicios'>('barberos');

  const [barberos, setBarberos] = useState<Barbero[]>([]);
  const [formBarbero, setFormBarbero] = useState({ name: '', email: '', password: '' });
  const [guardandoBarbero, setGuardandoBarbero] = useState(false);
  const [modalBarbero, setModalBarbero] = useState(false);

  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [formServicio, setFormServicio] = useState({ nombre: '', precio: '', descripcion: '' });
  const [guardandoServicio, setGuardandoServicio] = useState(false);
  const [modalServicio, setModalServicio] = useState(false);

  const cargarBarberos = async () => {
    try {
      const res = await fetch(`${API}/barberos`);
      const data = await res.json();
      setBarberos(Array.isArray(data) ? data : []);
    } catch { setBarberos([]); }
  };

  const cargarServicios = async () => {
    try {
      const res = await fetch(`${API}/servicios`);
      const data = await res.json();
      setServicios(Array.isArray(data) ? data : []);
    } catch { setServicios([]); }
  };

  useEffect(() => { cargarBarberos(); cargarServicios(); }, []);

  const crearBarbero = async () => {
    if (!formBarbero.name || !formBarbero.email || !formBarbero.password) return;
    setGuardandoBarbero(true);
    try {
      await fetch(`${API}/barberos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formBarbero),
      });
      setFormBarbero({ name: '', email: '', password: '' });
      setModalBarbero(false);
      cargarBarberos();
    } finally { setGuardandoBarbero(false); }
  };

  const eliminarBarbero = async (id: number) => {
    if (!confirm('¿Eliminar este barbero?')) return;
    await fetch(`${API}/barberos/${id}`, { method: 'DELETE' });
    cargarBarberos();
  };

  const crearServicio = async () => {
    if (!formServicio.nombre || !formServicio.precio) return;
    setGuardandoServicio(true);
    try {
      await fetch(`${API}/servicios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formServicio, precio: parseFloat(formServicio.precio) }),
      });
      setFormServicio({ nombre: '', precio: '', descripcion: '' });
      setModalServicio(false);
      cargarServicios();
    } finally { setGuardandoServicio(false); }
  };

  const eliminarServicio = async (id: number) => {
    if (!confirm('¿Eliminar este servicio?')) return;
    await fetch(`${API}/servicios/${id}`, { method: 'DELETE' });
    cargarServicios();
  };

  const formatPrecio = (precio: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(precio);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'system-ui, sans-serif' }}>

      <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e2e8f0', padding: '14px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '22px', fontWeight: '800', color: '#1e293b' }}>✂️ BarberAdmin</span>
          <span style={{ background: '#fef3c7', color: '#92400e', fontSize: '11px', fontWeight: '700', padding: '2px 8px', borderRadius: '999px' }}>ADMIN</span>
        </div>
        <button onClick={logout}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '14px', fontWeight: '600' }}>
          ⇥ Cerrar Sesión
        </button>
      </div>

      <div style={{ padding: '28px', maxWidth: '900px', margin: '0 auto' }}>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', borderBottom: '1px solid #e2e8f0' }}>
          {(['barberos', 'servicios'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{
                padding: '10px 20px', border: 'none', background: 'none', cursor: 'pointer',
                fontSize: '15px', fontWeight: '600',
                color: tab === t ? '#2563eb' : '#94a3b8',
                borderBottom: tab === t ? '2px solid #2563eb' : '2px solid transparent',
                marginBottom: '-1px', transition: 'all 0.15s'
              }}>
              {t === 'barberos' ? '💈 Barberos' : '✂️ Servicios'}
            </button>
          ))}
        </div>

        {tab === 'barberos' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', margin: 0 }}>Barberos</h2>
                <p style={{ fontSize: '13px', color: '#94a3b8', margin: '2px 0 0' }}>{barberos.length} profesionales registrados</p>
              </div>
              <button onClick={() => setModalBarbero(true)}
                style={{ background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 18px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>
                + Nuevo Barbero
              </button>
            </div>
            <div style={{ display: 'grid', gap: '12px' }}>
              {barberos.length === 0 ? (
                <div style={{ background: 'white', borderRadius: '12px', padding: '40px', textAlign: 'center', color: '#94a3b8', border: '1px solid #e2e8f0' }}>
                  No hay barberos registrados aún
                </div>
              ) : barberos.map(b => (
                <div key={b.id} style={{ background: 'white', borderRadius: '12px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '18px', flexShrink: 0 }}>
                    {b.name.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '700', fontSize: '15px', color: '#1e293b' }}>{b.name}</div>
                    <div style={{ fontSize: '13px', color: '#64748b' }}>{b.email}</div>
                  </div>
                  <span style={{ background: '#dbeafe', color: '#1d4ed8', fontSize: '12px', fontWeight: '600', padding: '3px 10px', borderRadius: '999px' }}>
                    {b.role}
                  </span>
                  <button onClick={() => eliminarBarbero(b.id)}
                    style={{ background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'servicios' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', margin: 0 }}>Servicios</h2>
                <p style={{ fontSize: '13px', color: '#94a3b8', margin: '2px 0 0' }}>{servicios.length} servicios disponibles</p>
              </div>
              <button onClick={() => setModalServicio(true)}
                style={{ background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 18px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>
                + Nuevo Servicio
              </button>
            </div>
            <div style={{ display: 'grid', gap: '12px' }}>
              {servicios.length === 0 ? (
                <div style={{ background: 'white', borderRadius: '12px', padding: '40px', textAlign: 'center', color: '#94a3b8', border: '1px solid #e2e8f0' }}>
                  No hay servicios registrados aún
                </div>
              ) : servicios.map(s => (
                <div key={s.id} style={{ background: 'white', borderRadius: '12px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0 }}>
                    ✂️
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '700', fontSize: '15px', color: '#1e293b' }}>{s.nombre}</div>
                    {s.descripcion && <div style={{ fontSize: '13px', color: '#64748b' }}>{s.descripcion}</div>}
                  </div>
                  <div style={{ fontWeight: '700', fontSize: '16px', color: '#16a34a' }}>
                    {formatPrecio(s.precio)}
                  </div>
                  <button onClick={() => eliminarServicio(s.id)}
                    style={{ background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {modalBarbero && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '420px', margin: '0 16px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', marginBottom: '20px' }}>💈 Nuevo Barbero</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input placeholder="Nombre completo *" value={formBarbero.name}
                onChange={e => setFormBarbero({ ...formBarbero, name: e.target.value })}
                style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', outline: 'none' }} />
              <input placeholder="Email *" type="email" value={formBarbero.email}
                onChange={e => setFormBarbero({ ...formBarbero, email: e.target.value })}
                style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', outline: 'none' }} />
              <input placeholder="Contraseña *" type="password" value={formBarbero.password}
                onChange={e => setFormBarbero({ ...formBarbero, password: e.target.value })}
                style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', outline: 'none' }} />
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '20px' }}>
              <button onClick={() => setModalBarbero(false)}
                style={{ flex: 1, border: '1px solid #e2e8f0', background: 'white', borderRadius: '8px', padding: '10px', cursor: 'pointer', fontSize: '14px', color: '#64748b' }}>
                Cancelar
              </button>
              <button onClick={crearBarbero} disabled={guardandoBarbero || !formBarbero.name || !formBarbero.email || !formBarbero.password}
                style={{ flex: 1, border: 'none', background: '#2563eb', color: 'white', borderRadius: '8px', padding: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>
                {guardandoBarbero ? 'Guardando...' : 'Crear Barbero'}
              </button>
            </div>
          </div>
        </div>
      )}

      {modalServicio && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '420px', margin: '0 16px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', marginBottom: '20px' }}>✂️ Nuevo Servicio</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input placeholder="Nombre del servicio *" value={formServicio.nombre}
                onChange={e => setFormServicio({ ...formServicio, nombre: e.target.value })}
                style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', outline: 'none' }} />
              <input placeholder="Precio *" type="number" value={formServicio.precio}
                onChange={e => setFormServicio({ ...formServicio, precio: e.target.value })}
                style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', outline: 'none' }} />
              <input placeholder="Descripción (opcional)" value={formServicio.descripcion}
                onChange={e => setFormServicio({ ...formServicio, descripcion: e.target.value })}
                style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', outline: 'none' }} />
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '20px' }}>
              <button onClick={() => setModalServicio(false)}
                style={{ flex: 1, border: '1px solid #e2e8f0', background: 'white', borderRadius: '8px', padding: '10px', cursor: 'pointer', fontSize: '14px', color: '#64748b' }}>
                Cancelar
              </button>
              <button onClick={crearServicio} disabled={guardandoServicio || !formServicio.nombre || !formServicio.precio}
                style={{ flex: 1, border: 'none', background: '#2563eb', color: 'white', borderRadius: '8px', padding: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>
                {guardandoServicio ? 'Guardando...' : 'Crear Servicio'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}