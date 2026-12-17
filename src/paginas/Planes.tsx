// Planes y suscripción (pantalla de pago). En las tiendas cobra Apple o Google vía RevenueCat.
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useCuenta } from '../cuenta/contexto';
import { PLAN } from '../cuenta/config';
import { comprar, ofertas, restaurar } from '../cuenta/pagos';
import type { Oferta } from '../cuenta/tipos';
import { useTitulo } from '../titulo';

export default function Planes() {
  useTitulo(`Planes de ${PLAN.nombrePro}`);
  const { usuario, plan, pagos, proveedor, refrescar } = useCuenta();
  const ir = useNavigate();
  const [lista, setLista] = useState<Oferta[] | null>(null);
  const [elegida, setElegida] = useState('');
  const [estado, setEstado] = useState<'' | 'comprando' | 'restaurando'>('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    ofertas(pagos).then((o) => { setLista(o); setElegida(o[0]?.id ?? ''); }).catch(() => setLista([]));
  }, [pagos]);

  const pagar = async () => {
    if (!usuario) { ir(`/registro?volver=${encodeURIComponent('/planes')}`); return; }
    setEstado('comprando'); setMensaje('');
    try {
      const ok = await comprar(pagos, elegida, proveedor);
      await refrescar();
      if (ok) ir('/cuenta');
    } catch (e) { setMensaje((e as Error).message); } finally { setEstado(''); }
  };

  return (
    <div className="planes">
      <h1 className="titulo-pagina">{PLAN.nombrePro}</h1>
      <p className="planes__bajada">Todas las guías de todos los vehículos del catálogo, sin límite mensual.</p>

      <div className="comparar">
        <section className="comparar__plan">
          <h2>Gratis</h2>
          <ul className="lista lista--check">
            <li>{PLAN.limiteGratis} vehículos distintos al mes</li>
            <li>Todas las guías de esos vehículos</li>
            <li>Versión general de cada trabajo</li>
          </ul>
        </section>
        <section className="comparar__plan comparar__plan--pro">
          <h2>{PLAN.nombrePro}</h2>
          <ul className="lista lista--check">
            <li>Todos los autos, camionetas y camiones</li>
            <li>Guías adaptadas a cada motor y caja</li>
            <li>Aprietes de culata y fichas técnicas</li>
            <li>Las guías y vehículos nuevos que agreguemos</li>
          </ul>
        </section>
      </div>

      {plan?.pro ? (
        <p className="nota nota--consejo">Ya tienes {PLAN.nombrePro}. <Link to="/cuenta">Ver tu cuenta</Link></p>
      ) : pagos === 'web' ? (
        <p className="nota nota--vehiculo">Por ahora la suscripción se contrata desde la app de Appriete en App Store o Google Play. Si ya la tienes, inicia sesión con la misma cuenta y el acceso se activa aquí también.</p>
      ) : lista === null ? <p className="cargando">Cargando precios…</p> : lista.length === 0 ? (
        <p className="alerta">No pudimos cargar los planes de la tienda. Revisa tu conexión y vuelve a intentar.</p>
      ) : (
        <>
          <div className="ofertas" role="radiogroup" aria-label="Elige tu plan">
            {lista.map((o) => (
              <button key={o.id} role="radio" aria-checked={elegida === o.id} className={`oferta ${elegida === o.id ? 'oferta--activa' : ''}`} onClick={() => setElegida(o.id)}>
                <span className="oferta__titulo">{o.titulo}</span>
                <span className="oferta__precio">{o.precio}<small>{o.periodo === 'anual' ? ' al año' : ' al mes'}</small></span>
                {o.detalle && <span className="oferta__detalle">{o.detalle}</span>}
              </button>
            ))}
          </div>
          {mensaje && <p className="alerta">{mensaje}</p>}
          <button className="boton boton--grande planes__pagar" disabled={!elegida || estado !== ''} onClick={pagar}>
            {estado === 'comprando' ? 'Procesando…' : usuario ? 'Suscribirme' : 'Crear cuenta para suscribirme'}
          </button>
          {pagos === 'tienda' && (
            <button className="enlace" disabled={estado !== ''} onClick={async () => {
              setEstado('restaurando'); setMensaje('');
              try { const ok = await restaurar(pagos); await refrescar(); setMensaje(ok ? 'Listo, recuperamos tu suscripción.' : 'No encontramos una suscripción activa en esta cuenta de la tienda.'); }
              catch { setMensaje('No se pudieron restaurar las compras.'); } finally { setEstado(''); }
            }}>Restaurar compras</button>
          )}
          <p className="planes__legal">
            La suscripción se renueva sola al final de cada período, al mismo precio, salvo que la canceles al menos 24 horas antes desde los ajustes de tu
            cuenta de {pagos === 'tienda' ? 'la tienda' : 'App Store o Google Play'}. El cobro se hace a tu cuenta de la tienda al confirmar la compra.
            {' '}<Link to="/terminos">Términos de uso</Link> y <Link to="/privacidad">política de privacidad</Link>.
          </p>
          {pagos === 'prueba' && <p className="planes__legal">Modo de prueba: los precios son de ejemplo y la compra se simula, no se cobra nada.</p>}
        </>
      )}
    </div>
  );
}
