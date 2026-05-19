'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

interface Barbero {
  id: number;
  name: string;
  email: string;
}

interface Cita {
  id?: number;
  clienteNombre: string;
  clienteTelefono: string;
  barbero: string;
  servicio: string;
  fechaHora: string;
  estado?: string;
  precio?: number | null;
  ganancia?: number | null;
  metodoPago?: string | null;
  puntos?: number | null;
}

interface ResumenDia {
  fecha: string;
  totalGeneral: number;
  porMetodo: { efectivo: number; transferencia: number; datafono: number };
  porBarbero: Record<string, { ventas: number; ganancia: number; servicios: number }>;
  totalCitas: number;
}

const API_CITAS     = 'http://https://barberadmin-back-production.up.railway.app/citas';
const API_BARBEROS  = 'http://https://barberadmin-back-production.up.railway.app/barberos';
const API_SERVICIOS = 'http://https://barberadmin-back-production.up.railway.app/servicios';

const DURACIONES: Record<string, number> = {
  CORTE: 30, BARBA: 30, 'CORTE + BARBA': 60, CEJAS: 15, OTRO: 30,
};

function generarSlots() {
  const slots: string[] = [];
  for (let h = 7; h < 20; h++) {
    for (const m of [0, 30]) {
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    }
  }
  return slots;
}

const esHoraPasada = (slot: string, fechaSeleccionada: Date) => {
  const ahora = new Date();
  const [h, m] = slot.split(':').map(Number);
  const fechaSlot = new Date(fechaSeleccionada);
  fechaSlot.setHours(h, m, 0, 0);
  return fechaSlot < ahora;
};
const SLOTS = generarSlots();

function formatFecha(fecha: Date) {
  return fecha.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
}
function fechaHoraISO(fecha: Date, slot: string) {
  const [h, m] = slot.split(':');
  const d = new Date(fecha);
  d.setHours(parseInt(h), parseInt(m), 0, 0);
  return d.toISOString();
}
function getSlotDeCita(fechaHora: string) {
  const d = new Date(fechaHora);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function getColorEstado(estado?: string) {
  if (estado === 'completada') return '#22c55e';
  if (estado === 'cancelada')  return '#ef4444';
  if (estado === 'bloqueado')  return '#6b7280';
  return '#a855f7';
}
function formatHora(fechaHora: string) {
  const d = new Date(fechaHora);
  return d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
}
function formatFechaCorta(fechaHora: string) {
  const d = new Date(fechaHora);
  return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
}
function formatPesos(n: number) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
}
function fechaISO(d: Date) {
  return d.toISOString().split('T')[0];
}

interface ModalFacturaProps {
  cita: Cita;
  servicios: { id: number; nombre: string; precio: number; porcentajeBarbero?: number }[];
  onCerrar: () => void;
  onPagar: (datos: { precio: number; ganancia: number; metodoPago: string; puntos: number }) => void;
}

function ModalFactura({ cita, servicios, onCerrar, onPagar }: ModalFacturaProps) {
  const servicioInfo = servicios.find(s => s.nombre === cita.servicio);
  const [precio, setPrecio]   = useState<number>(servicioInfo?.precio || 0);
  const [propina, setPropina] = useState<number>(0);
  const porcentaje            = servicioInfo?.porcentajeBarbero ?? 50;
  const ganancia              = Math.round(((precio + propina) * porcentaje) / 100);
  const puntos                = Math.round(precio / 1000);
  const [metodoPago, setMetodoPago] = useState<'efectivo' | 'transferencia' | 'datafono'>('efectivo');
  const [pagando, setPagando] = useState(false);

  const handlePagar = async () => {
    setPagando(true);
    await onPagar({ precio: precio + propina, ganancia, metodoPago, puntos });
    setPagando(false);
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', border: '1px solid #e2e8f0', borderRadius: '8px',
    padding: '10px 14px', fontSize: '15px', color: '#1e293b',
    outline: 'none', boxSizing: 'border-box', background: 'white',
  };
  const labelStyle: React.CSSProperties = {
    fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '6px', display: 'block',
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999 }}>
      <div style={{ background: 'white', borderRadius: '16px', width: '440px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.25)', fontFamily: 'system-ui, sans-serif' }}>

        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', gap: '32px' }}>
              <div>
                <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Cliente</div>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>{cita.clienteNombre}</div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Hora</div>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>{formatHora(cita.fechaHora)}</div>
              </div>
            </div>
            <button onClick={onCerrar} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '20px' }}>X</button>
          </div>
          <div style={{ marginTop: '12px' }}>
            <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600' }}>Servicio</div>
            <div style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b' }}>{cita.servicio}</div>
          </div>
        </div>

        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={labelStyle}>Precio ($)</label>
            <input type="number" value={precio} onChange={e => setPrecio(Number(e.target.value))}
              style={inputStyle}
              onFocus={e => (e.currentTarget.style.borderColor = '#2563eb')}
              onBlur={e => (e.currentTarget.style.borderColor = '#e2e8f0')} />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Ganancia Barbero</label>
              <input type="number" value={ganancia} readOnly
                style={{ ...inputStyle, background: '#f8fafc', color: '#22c55e', fontWeight: '700' }} />
            </div>
            <div style={{ width: '120px' }}>
              <label style={labelStyle}>Porcentaje %</label>
              <input type="number" value={porcentaje} readOnly
                style={{ ...inputStyle, background: '#f8fafc' }} />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Propina Voluntaria ($)</label>
            <input type="number" value={propina} onChange={e => setPropina(Number(e.target.value))}
              style={inputStyle}
              onFocus={e => (e.currentTarget.style.borderColor = '#2563eb')}
              onBlur={e => (e.currentTarget.style.borderColor = '#e2e8f0')} />
          </div>

          <div>
            <label style={{ ...labelStyle, fontWeight: '700', color: '#1e293b', fontSize: '14px' }}>Forma de pago</label>
            <div style={{ display: 'flex', gap: '20px' }}>
              {(['efectivo', 'transferencia', 'datafono'] as const).map(m => (
                <label key={m} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '14px', color: '#374151' }}>
                  <input type="radio" name="metodoPago" checked={metodoPago === m} onChange={() => setMetodoPago(m)}
                    style={{ accentColor: '#2563eb', width: '16px', height: '16px' }} />
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div style={{ padding: '14px 24px 20px', borderTop: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: '13px', color: '#d97706', fontWeight: '600' }}>
            Sumara {puntos} puntos
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={onCerrar}
              style={{ padding: '10px 20px', border: '1px solid #e2e8f0', borderRadius: '8px', background: 'white', color: '#374151', fontWeight: '600', fontSize: '14px', cursor: 'pointer' }}>
              CANCELAR
            </button>
            <button onClick={handlePagar} disabled={pagando || precio <= 0}
              style={{ padding: '10px 24px', border: 'none', borderRadius: '8px', background: precio > 0 ? '#2563eb' : '#93c5fd', color: 'white', fontWeight: '700', fontSize: '14px', cursor: precio > 0 ? 'pointer' : 'not-allowed' }}>
              {pagando ? 'PROCESANDO...' : 'PAGAR'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PanelResumenProps {
  fecha: Date;
  onCerrar: () => void;
}

function PanelResumen({ fecha, onCerrar }: PanelResumenProps) {
  const [resumen, setResumen] = useState<ResumenDia | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      try {
        const res = await fetch(`${API_CITAS}/resumen-dia?fecha=${fechaISO(fecha)}`);
        const data = await res.json();
        setResumen(data);
      } catch { setResumen(null); }
      finally { setCargando(false); }
    };
    cargar();
  }, [fecha]);

  const metodos = [
    { key: 'efectivo',      label: 'Efectivo',      color: '#22c55e', bg: '#dcfce7' },
    { key: 'transferencia', label: 'Transferencia', color: '#2563eb', bg: '#dbeafe' },
    { key: 'datafono',      label: 'Datafono',      color: '#8b5cf6', bg: '#ede9fe' },
  ];

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99998 }}>
      <div style={{ background: 'white', borderRadius: '16px', width: '520px', maxHeight: '85vh', overflow: 'auto', boxShadow: '0 24px 60px rgba(0,0,0,0.25)', fontFamily: 'system-ui, sans-serif' }}>

        <div style={{ padding: '20px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' }}>Cierre de caja</div>
            <div style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', marginTop: '2px' }}>{formatFecha(fecha)}</div>
          </div>
          <button onClick={onCerrar} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '20px' }}>X</button>
        </div>

        {cargando ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>Cargando resumen...</div>
        ) : !resumen ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>No se pudo cargar el resumen</div>
        ) : (
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

            <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', borderRadius: '12px', padding: '20px 24px', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' }}>Total del dia</div>
                <div style={{ fontSize: '28px', fontWeight: '900', marginTop: '4px' }}>{formatPesos(resumen.totalGeneral)}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Servicios</div>
                <div style={{ fontSize: '28px', fontWeight: '900' }}>{resumen.totalCitas}</div>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>Por metodo de pago</div>
              <div style={{ display: 'flex', gap: '10px' }}>
                {metodos.map(({ key, label, color, bg }) => (
                  <div key={key} style={{ flex: 1, background: bg, borderRadius: '10px', padding: '14px', textAlign: 'center' }}>
                    <div style={{ fontSize: '11px', color, fontWeight: '700', textTransform: 'uppercase' }}>{label}</div>
                    <div style={{ fontSize: '16px', fontWeight: '800', color, marginTop: '4px' }}>
                      {formatPesos((resumen.porMetodo as any)[key] || 0)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {Object.keys(resumen.porBarbero).length > 0 && (
              <div>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>Por barbero</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {Object.entries(resumen.porBarbero).map(([nombre, datos]) => (
                    <div key={nombre} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', background: '#f8fafc', borderRadius: '10px' }}>
                      <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '800', fontSize: '15px', flexShrink: 0 }}>
                        {nombre.charAt(0).toUpperCase()}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: '700', color: '#1e293b', fontSize: '14px' }}>{nombre}</div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{datos.servicios} servicio{datos.servicios !== 1 ? 's' : ''}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b' }}>{formatPesos(datos.ventas)}</div>
                        <div style={{ fontSize: '12px', color: '#22c55e', fontWeight: '700' }}>+{formatPesos(datos.ganancia)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {resumen.totalCitas === 0 && (
              <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8', fontSize: '14px' }}>
                No hay servicios facturados para este dia
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CitasPage() {
  const { logout } = useAuth();
  const [barberos, setBarberos]     = useState<Barbero[]>([]);
  const [citas, setCitas]           = useState<Cita[]>([]);
  const [servicios, setServicios]   = useState<{ id: number; nombre: string; precio: number; porcentajeBarbero?: number }[]>([]);
  const [modalCalendario, setModalCalendario] = useState(false);
  const [fechaFiltro, setFechaFiltro] = useState(new Date());
  const [fecha, setFecha]           = useState(new Date());
  const [servicio, setServicio]     = useState('');
  const [clienteNombre, setClienteNombre]     = useState('');
  const [clienteTelefono, setClienteTelefono] = useState('');
  const [slotSeleccionado, setSlotSeleccionado] = useState<{ barbero: Barbero; slot: string } | null>(null);
  const [guardando, setGuardando]   = useState(false);
  const [modoBloqueo, setModoBloqueo] = useState(false);
  const [motivoBloqueo, setMotivoBloqueo] = useState('Almuerzo');
  const [citaAFacturar, setCitaAFacturar] = useState<Cita | null>(null);
  const [mostrarResumen, setMostrarResumen] = useState(false);

  const cargarBarberos = async () => {
    try { const res = await fetch(API_BARBEROS); setBarberos(await res.json()); } catch { setBarberos([]); }
  };
  const cargarCitas = async () => {
    try { const res = await fetch(API_CITAS); const data = await res.json(); setCitas(Array.isArray(data) ? data : []); } catch { setCitas([]); }
  };
  const cargarServicios = async () => {
    try {
      const res = await fetch(API_SERVICIOS);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) { setServicios(data); setServicio(data[0].nombre); }
    } catch { setServicios([]); }
  };

  useEffect(() => { cargarBarberos(); cargarCitas(); cargarServicios(); }, []);

  const citasDelDia = citas.filter(c => new Date(c.fechaHora).toDateString() === fecha.toDateString());

  const getCitaEnSlot = (barberoName: string, slot: string) => {
    return citasDelDia.find(c => {
      const slotCita = getSlotDeCita(c.fechaHora);
      const duracion = c.estado === 'bloqueado' ? 30 : (DURACIONES[c.servicio] || 30);
      const idxSlot = SLOTS.indexOf(slot);
      const idxCita = SLOTS.indexOf(slotCita);
      return c.barbero === barberoName && idxSlot >= idxCita && idxSlot < idxCita + duracion / 30;
    });
  };

  const handleSlotClick = (barbero: Barbero, slot: string) => {
    if (getCitaEnSlot(barbero.name, slot)) return;
    setSlotSeleccionado({ barbero, slot });
  };

  const guardarCita = async () => {
    if (!slotSeleccionado || !clienteNombre.trim()) return;
    setGuardando(true);
    try {
      await fetch(API_CITAS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clienteNombre, clienteTelefono, barbero: slotSeleccionado.barbero.name, servicio, fechaHora: fechaHoraISO(fecha, slotSeleccionado.slot), estado: 'pendiente' }),
      });
      setClienteNombre(''); setClienteTelefono(''); setSlotSeleccionado(null);
      await cargarCitas();
    } finally { setGuardando(false); }
  };

  const guardarBloqueo = async () => {
    if (!slotSeleccionado) return;
    setGuardando(true);
    try {
      await fetch(API_CITAS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clienteNombre: motivoBloqueo, clienteTelefono: '', barbero: slotSeleccionado.barbero.name, servicio: 'BLOQUEADO', fechaHora: fechaHoraISO(fecha, slotSeleccionado.slot), estado: 'bloqueado' }),
      });
      setSlotSeleccionado(null); await cargarCitas();
    } finally { setGuardando(false); }
  };

  const handleFacturar = async (datos: { precio: number; ganancia: number; metodoPago: string; puntos: number }) => {
    if (!citaAFacturar?.id) return;
    try {
      const res = await fetch(`${API_CITAS}/${citaAFacturar.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: 'completada', ...datos }),
      });
      if (!res.ok) throw new Error('Error al facturar');
      setCitaAFacturar(null);
      await cargarCitas();
    } catch {
      alert('Hubo un error al procesar el pago. Revisa la consola del backend.');
    }
  };

  const cambiarEstado = async (cita: Cita, estado: string) => {
    await fetch(`${API_CITAS}/${cita.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ estado }) });
    cargarCitas();
  };

  const eliminarCita = async (id?: number) => {
    if (!id || !confirm('Eliminar esta cita?')) return;
    await fetch(`${API_CITAS}/${id}`, { method: 'DELETE' });
    cargarCitas();
  };

  const cambiarFecha       = (dias: number) => { const n = new Date(fecha);       n.setDate(n.getDate() + dias); setFecha(n); };
  const cambiarFechaFiltro = (dias: number) => { const n = new Date(fechaFiltro); n.setDate(n.getDate() + dias); setFechaFiltro(n); };

  const citasVisibles = citas.filter(c => {
    const d = new Date(c.fechaHora);
    return c.estado !== 'bloqueado' && c.estado !== 'completada' && d.toDateString() === fechaFiltro.toDateString();
  });

  const totalPendientesDia  = citasVisibles.filter(c => c.estado === 'pendiente').length;
  const totalCompletadasDia = citas.filter(c => {
    const d = new Date(c.fechaHora);
    return c.estado === 'completada' && d.toDateString() === fechaFiltro.toDateString();
  }).length;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'system-ui, sans-serif' }}>

      <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e2e8f0', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b' }}>Citas</span>
          <button onClick={() => cambiarFechaFiltro(-1)} style={{ border: '1px solid #e2e8f0', background: 'white', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer' }}>{'<'}</button>
          <span style={{ fontSize: '14px', fontWeight: '600', color: '#334155' }}>{formatFecha(fechaFiltro)}</span>
          <button onClick={() => cambiarFechaFiltro(1)} style={{ border: '1px solid #e2e8f0', background: 'white', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer' }}>{'>'}</button>
          <button onClick={() => setFechaFiltro(new Date())} style={{ border: '1px solid #e2e8f0', background: 'white', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', fontSize: '12px', color: '#2563eb' }}>Hoy</button>
          <span style={{ background: '#fef3c7', color: '#d97706', borderRadius: '999px', padding: '2px 10px', fontSize: '12px', fontWeight: '700' }}>
            {totalPendientesDia} pendientes
          </span>
          <span style={{ background: '#dcfce7', color: '#16a34a', borderRadius: '999px', padding: '2px 10px', fontSize: '12px', fontWeight: '700' }}>
            {totalCompletadasDia} completadas
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button onClick={() => setMostrarResumen(true)}
            style={{ background: '#f1f5f9', color: '#1e293b', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>
            Caja del dia
          </button>
          <button onClick={() => setModalCalendario(true)}
            style={{ background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 18px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}>
            + Agendar Cita
          </button>
          <button onClick={logout}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '14px', fontWeight: '600' }}>
            Cerrar Sesion
          </button>
        </div>
      </div>

      <div style={{ padding: '24px' }}>
        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ padding: '12px 16px', width: '40px' }}><input type="checkbox" /></th>
                <th style={{ padding: '12px 8px', textAlign: 'left', color: '#64748b', fontWeight: '600' }}>Estado</th>
                <th style={{ padding: '12px 8px', textAlign: 'left', color: '#64748b', fontWeight: '600' }}>Fecha</th>
                <th style={{ padding: '12px 8px', textAlign: 'left', color: '#64748b', fontWeight: '600' }}>Hora</th>
                <th style={{ padding: '12px 8px', textAlign: 'left', color: '#64748b', fontWeight: '600' }}>Cliente</th>
                <th style={{ padding: '12px 8px', textAlign: 'left', color: '#64748b', fontWeight: '600' }}>Barbero</th>
                <th style={{ padding: '12px 8px', textAlign: 'left', color: '#64748b', fontWeight: '600' }}>Servicio</th>
                <th style={{ padding: '12px 8px', textAlign: 'left', color: '#64748b', fontWeight: '600' }}>Pago</th>
                <th style={{ padding: '12px 8px', textAlign: 'left', color: '#64748b', fontWeight: '600' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {citasVisibles.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '48px', color: '#94a3b8' }}>
                    No hay citas para {formatFecha(fechaFiltro)}
                  </td>
                </tr>
              ) : citasVisibles.map(cita => (
                <tr key={cita.id} style={{ borderBottom: '1px solid #f1f5f9' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#f8fafc')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'white')}>
                  <td style={{ padding: '12px 16px' }}><input type="checkbox" /></td>
                  <td style={{ padding: '12px 8px' }}>
                    <span style={{ background: getColorEstado(cita.estado) + '22', color: getColorEstado(cita.estado), padding: '3px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
                      {cita.estado || 'pendiente'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 8px', color: '#374151' }}>{formatFechaCorta(cita.fechaHora)}</td>
                  <td style={{ padding: '12px 8px', color: '#374151', fontWeight: '600' }}>{formatHora(cita.fechaHora)}</td>
                  <td style={{ padding: '12px 8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#0ea5e9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '13px', flexShrink: 0 }}>
                        {cita.clienteNombre.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600', color: '#1e293b' }}>{cita.clienteNombre}</div>
                        {cita.clienteTelefono && <div style={{ fontSize: '12px', color: '#94a3b8' }}>{cita.clienteTelefono}</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '13px', flexShrink: 0 }}>
                        {cita.barbero.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ color: '#374151' }}>{cita.barbero}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 8px', color: '#374151', fontWeight: '500' }}>{cita.servicio}</td>
                  <td style={{ padding: '12px 8px' }}>
                    {cita.estado === 'completada' && cita.precio ? (
                      <div>
                        <div style={{ fontWeight: '700', color: '#16a34a', fontSize: '13px' }}>{formatPesos(Number(cita.precio))}</div>
                        <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'capitalize' }}>{cita.metodoPago}</div>
                      </div>
                    ) : (
                      <span style={{ color: '#cbd5e1', fontSize: '12px' }}>-</span>
                    )}
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {cita.estado === 'pendiente' && (
                        <button onClick={() => setCitaAFacturar(cita)} title="Facturar"
                          style={{ background: '#dcfce7', color: '#16a34a', border: 'none', borderRadius: '6px', padding: '5px 10px', cursor: 'pointer', fontSize: '13px', fontWeight: '700' }}>
                          $ Cobrar
                        </button>
                      )}
                      {cita.estado === 'completada' && (
                        <span style={{ fontSize: '13px', padding: '4px 8px', background: '#dcfce7', color: '#16a34a', borderRadius: '6px', fontWeight: '700' }}>Pagado</span>
                      )}
                      <button onClick={() => cambiarEstado(cita, 'cancelada')} title="Cancelar"
                        style={{ background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '6px', padding: '5px 8px', cursor: 'pointer', fontSize: '13px' }}>
                        X
                      </button>
                      <button onClick={() => eliminarCita(cita.id)} title="Eliminar"
                        style={{ background: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: '6px', padding: '5px 8px', cursor: 'pointer', fontSize: '13px' }}>
                        Del
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {citaAFacturar && (
        <ModalFactura
          cita={citaAFacturar}
          servicios={servicios}
          onCerrar={() => setCitaAFacturar(null)}
          onPagar={handleFacturar}
        />
      )}

      {mostrarResumen && (
        <PanelResumen fecha={fechaFiltro} onCerrar={() => setMostrarResumen(false)} />
      )}

      {modalCalendario && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: 'white', borderRadius: '16px', width: '95vw', maxWidth: '1100px', height: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>Agendar Cita</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={() => cambiarFecha(-1)} style={{ border: '1px solid #e2e8f0', background: 'white', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer' }}>{'<'}</button>
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#334155', minWidth: '160px', textAlign: 'center' }}>{formatFecha(fecha)}</span>
                <button onClick={() => cambiarFecha(1)} style={{ border: '1px solid #e2e8f0', background: 'white', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer' }}>{'>'}</button>
                <button onClick={() => setFecha(new Date())} style={{ border: '1px solid #e2e8f0', background: 'white', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', fontSize: '12px', color: '#2563eb' }}>Hoy</button>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={() => { setModoBloqueo(!modoBloqueo); setSlotSeleccionado(null); }}
                  style={{ border: `2px solid ${modoBloqueo ? '#6b7280' : '#e2e8f0'}`, background: modoBloqueo ? '#6b7280' : 'white', color: modoBloqueo ? 'white' : '#6b7280', borderRadius: '8px', padding: '5px 12px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
                  {modoBloqueo ? 'Bloqueo ON' : 'Bloquear'}
                </button>
                {!modoBloqueo && servicios.length > 0 && (
                  <select value={servicio} onChange={e => setServicio(e.target.value)}
                    style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '5px 10px', fontSize: '13px', fontWeight: '600' }}>
                    {servicios.map(s => <option key={s.id} value={s.nombre}>{s.nombre}</option>)}
                  </select>
                )}
                <button onClick={() => { setModalCalendario(false); setSlotSeleccionado(null); }}
                  style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontSize: '13px', color: '#64748b', fontWeight: '600' }}>
                  Cerrar
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
              <div style={{ width: '260px', borderRight: '1px solid #e2e8f0', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', overflow: 'auto', flexShrink: 0 }}>
                {slotSeleccionado && !modoBloqueo && (
                  <>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b' }}>Nueva Cita</div>
                    <div style={{ padding: '8px 12px', background: '#f1f5f9', borderRadius: '8px', fontSize: '12px', color: '#475569' }}>
                      <div style={{ fontWeight: '600' }}>{slotSeleccionado.barbero.name}</div>
                      <div>{slotSeleccionado.slot} - {servicio}</div>
                      <div>{formatFecha(fecha)}</div>
                    </div>
                    <input placeholder="Nombre del cliente *" value={clienteNombre} onChange={e => setClienteNombre(e.target.value)}
                      style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 10px', fontSize: '13px', outline: 'none' }} />
                    <input placeholder="Telefono" value={clienteTelefono} onChange={e => setClienteTelefono(e.target.value)}
                      style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 10px', fontSize: '13px', outline: 'none' }} />
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => setSlotSeleccionado(null)} style={{ flex: 1, border: '1px solid #e2e8f0', background: 'white', borderRadius: '8px', padding: '7px', cursor: 'pointer', fontSize: '13px', color: '#64748b' }}>Cancelar</button>
                      <button onClick={guardarCita} disabled={guardando || !clienteNombre.trim()}
                        style={{ flex: 1, border: 'none', background: clienteNombre.trim() ? '#2563eb' : '#93c5fd', color: 'white', borderRadius: '8px', padding: '7px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
                        {guardando ? '...' : 'Guardar'}
                      </button>
                    </div>
                  </>
                )}
                {slotSeleccionado && modoBloqueo && (
                  <>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b' }}>Bloquear</div>
                    <div style={{ padding: '8px 12px', background: '#f1f5f9', borderRadius: '8px', fontSize: '12px', color: '#475569' }}>
                      <div style={{ fontWeight: '600' }}>{slotSeleccionado.barbero.name}</div>
                      <div>{slotSeleccionado.slot} - {formatFecha(fecha)}</div>
                    </div>
                    <select value={motivoBloqueo} onChange={e => setMotivoBloqueo(e.target.value)}
                      style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 10px', fontSize: '13px' }}>
                      <option>Almuerzo</option><option>Descanso</option><option>Ocupado</option><option>No disponible</option>
                    </select>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => setSlotSeleccionado(null)} style={{ flex: 1, border: '1px solid #e2e8f0', background: 'white', borderRadius: '8px', padding: '7px', cursor: 'pointer', fontSize: '13px', color: '#64748b' }}>Cancelar</button>
                      <button onClick={guardarBloqueo} disabled={guardando} style={{ flex: 1, border: 'none', background: '#6b7280', color: 'white', borderRadius: '8px', padding: '7px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
                        {guardando ? '...' : 'Bloquear'}
                      </button>
                    </div>
                  </>
                )}
                {!slotSeleccionado && (
                  <>
                    <div style={{ fontSize: '13px', color: '#94a3b8', textAlign: 'center', marginTop: '20px' }}>
                      {modoBloqueo ? 'Selecciona un slot para bloquearlo' : 'Selecciona un horario disponible'}
                    </div>
                    <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {[
                        { color: '#e0f2fe', border: '#0ea5e9', label: 'Hora disponible' },
                        { color: '#f3e8ff', border: '#a855f7', label: 'Cita pendiente' },
                        { color: '#dcfce7', border: '#22c55e', label: 'Completada' },
                        { color: '#fee2e2', border: '#ef4444', label: 'Cancelada' },
                        { color: '#f3f4f6', border: '#6b7280', label: 'Bloqueado' },
                      ].map(({ color, border, label }) => (
                        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#64748b' }}>
                          <div style={{ width: '14px', height: '14px', borderRadius: '3px', background: color, border: `1.5px solid ${border}`, flexShrink: 0 }} />
                          {label}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
              <div style={{ flex: 1, overflow: 'auto' }}>
                {barberos.length === 0 ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8' }}>No hay barberos registrados</div>
                ) : (
                  <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: `${barberos.length * 150 + 70}px` }}>
                    <thead>
                      <tr style={{ backgroundColor: 'white', position: 'sticky', top: 0, zIndex: 10, boxShadow: '0 1px 0 #e2e8f0' }}>
                        <th style={{ width: '65px', padding: '10px 8px', borderRight: '1px solid #e2e8f0' }}></th>
                        {barberos.map(b => (
                          <th key={b.id} style={{ padding: '10px 8px', textAlign: 'center', borderRight: '1px solid #e2e8f0', minWidth: '140px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '14px' }}>
                                {b.name.charAt(0).toUpperCase()}
                              </div>
                              <span style={{ fontSize: '12px', fontWeight: '600', color: '#1e293b' }}>{b.name}</span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {SLOTS.map(slot => (
                        <tr key={slot} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '0 8px', fontSize: '11px', color: '#94a3b8', textAlign: 'right', borderRight: '1px solid #e2e8f0', verticalAlign: 'middle', height: '38px' }}>{slot}</td>
                          {barberos.map(b => {
                            const cita = getCitaEnSlot(b.name, slot);
                            const esPrimero = cita && getSlotDeCita(cita.fechaHora) === slot;
                            const esOcupadoSinPrimero = cita && !esPrimero;
                            if (esOcupadoSinPrimero) {
                              return <td key={b.id} style={{ borderRight: '1px solid #e2e8f0', background: cita.estado === 'bloqueado' ? '#f3f4f6' : '#faf5ff' }} />;
                            }
                            return (
                              <td key={b.id} style={{ padding: '2px 4px', borderRight: '1px solid #e2e8f0', verticalAlign: 'top' }}>
                                {esPrimero && cita ? (
                                  <div style={{ background: getColorEstado(cita.estado) + '22', border: `1.5px solid ${getColorEstado(cita.estado)}`, borderRadius: '6px', padding: '3px 6px', height: '32px', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                    <div style={{ fontSize: '11px', fontWeight: '600', color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                      {cita.estado === 'bloqueado' ? `[B] ${cita.clienteNombre}` : cita.clienteNombre}
                                    </div>
                                    {cita.estado !== 'bloqueado' && <div style={{ fontSize: '10px', color: '#64748b' }}>{cita.servicio}</div>}
                                  </div>
                                ) : (
                                  <div onClick={() => handleSlotClick(b, slot)}
                                    style={{ height: '34px', borderRadius: '6px', cursor: 'pointer', border: '1.5px solid transparent', transition: 'all 0.15s' }}
                                    onMouseEnter={e => { const el = e.currentTarget as HTMLDivElement; el.style.background = modoBloqueo ? '#f3f4f6' : '#e0f2fe'; el.style.borderColor = modoBloqueo ? '#6b7280' : '#0ea5e9'; }}
                                    onMouseLeave={e => { const el = e.currentTarget as HTMLDivElement; el.style.background = 'transparent'; el.style.borderColor = 'transparent'; }}
                                  />
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}