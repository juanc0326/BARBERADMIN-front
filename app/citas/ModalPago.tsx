'use client';
import { useState } from 'react';

interface ModalPagoProps {
  cita: any;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  serviciosDisponibles: { id: number; nombre: string; precio: number }[];
  barberosDisponibles: { id: number; name: string }[];
}

export default function ModalPago({ cita, isOpen, onClose, onSuccess, serviciosDisponibles, barberosDisponibles }: ModalPagoProps) {
  const [metodoPago, setMetodoPago] = useState('Efectivo');
  const [propina, setPropina] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  if (!isOpen || !cita) return null;

  const servicioEncontrado = serviciosDisponibles.find(
    s => s.nombre.toLowerCase() === cita.servicio.toLowerCase()
  );
  const precio = servicioEncontrado ? servicioEncontrado.precio : 42000;

  const barberoEncontrado = barberosDisponibles.find(
    b => b.name.toLowerCase() === cita.barbero.toLowerCase()
  );
  const barberoId = barberoEncontrado ? barberoEncontrado.id : 1;

  const porcentajeComision = 50;
  const gananciaBarbero = precio * (porcentajeComision / 100);
  const puntos = Math.floor(precio / 1000);

  const handlePagar = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://https://barberadmin-back-production.up.railway.app/contabilidad/pagar-cita/${cita.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ precio, porcentajeComision, metodoPago, propina: Number(propina), puntos, barberoId })
      });
      if (res.ok) {
        alert('¡Pago procesado con éxito!');
        onSuccess();
        onClose();
      } else {
        alert('Hubo un error al procesar el pago en el servidor.');
      }
    } catch {
      alert('Error de conexión con el backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999 }}>
      <div style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '500px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', fontFamily: 'system-ui, sans-serif' }}>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>Cliente</label>
            <div style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b', marginTop: '2px' }}>{cita.clienteNombre}</div>
          </div>
          <div>
            <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>Hora</label>
            <div style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b', marginTop: '2px' }}>{new Date(cita.fechaHora).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}</div>
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>Servicio</label>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#334155' }}>{cita.servicio.toUpperCase()}</div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>Precio ($)</label>
          <input type="number" readOnly value={precio} style={{ width: '100%', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 12px', background: '#f8fafc', fontSize: '14px', marginTop: '4px', outline: 'none' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>Ganancia Barbero</label>
            <input type="number" readOnly value={gananciaBarbero} style={{ width: '100%', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 12px', background: '#f8fafc', fontSize: '14px', marginTop: '4px', outline: 'none' }} />
          </div>
          <div>
            <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>Porcentaje %</label>
            <input type="number" readOnly value={porcentajeComision} style={{ width: '100%', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 12px', background: '#f8fafc', fontSize: '14px', marginTop: '4px', outline: 'none' }} />
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>Propina Voluntaria ($)</label>
          <input type="number" value={propina} onChange={e => setPropina(Number(e.target.value))} style={{ width: '100%', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', fontSize: '14px', marginTop: '4px', outline: 'none' }} placeholder="Ej: 2000" />
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b', display: 'block', marginBottom: '8px' }}>Forma de pago</label>
          <div style={{ display: 'flex', gap: '16px' }}>
            {['Efectivo', 'Transferencia', 'Datafono'].map((metodo) => (
              <label key={metodo} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: '#334155', cursor: 'pointer' }}>
                <input type="radio" name="metodoPago" checked={metodoPago === metodo} onChange={() => setMetodoPago(metodo)} style={{ cursor: 'pointer' }} />
                {metodo}
              </label>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
          <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>✨ Sumará {puntos} puntos</span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={onClose} style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', padding: '8px 16px', fontSize: '13px', color: '#64748b', fontWeight: '600', cursor: 'pointer' }}>
              CANCELAR
            </button>
            <button onClick={handlePagar} disabled={loading} style={{ background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 20px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
              {loading ? 'PROCESANDO...' : 'PAGAR'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}