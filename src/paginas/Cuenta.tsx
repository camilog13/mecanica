// Pestaña Cuenta: perfil, plan, accesos a ajustes y documentos, cierre de sesión y borrado de cuenta.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Capacitor } from '@capacitor/core';
import { useCuenta } from '../cuenta/contexto';
import { PLAN } from '../cuenta/config';
import { Cupos, mesSiguiente, nombreMes } from '../componentes/AccesoVehiculo';
import { useTitulo } from '../titulo';

const GESTIONAR: Record<string, string> = {
  ios: 'https://apps.apple.com/account/subscriptions',
  android: 'https://play.google.com/store/account/subscriptions',
};

export default function Cuenta() {
  useTitulo('Tu cuenta');
  const { listo, usuario, plan, proveedor, refrescar } = useCuenta();
  const ir = useNavigate();
  const [borrar, setBorrar] = useState<'' | 'confirmar' | 'borrando'>('');
  const [error, setError] = useState('');
  if (!listo) return <p className="cargando">Cargando…</p>;

  return (
    <div className="cuenta">
      <h1 className="titulo-pagina">Cuenta</h1>
      {!usuario ? (
        <section className="tarjeta tarjeta--invita">
          <h2>Guarda tus vehículos y abre las guías completas</h2>
          <p>Con la cuenta gratis tienes {PLAN.limiteGratis} vehículos al mes. Con {PLAN.nombrePro}, todo el catálogo.</p>
          <div className="acceso__botones">
            <Link className="boton boton--grande" to="/registro">Crear cuenta gratis</Link>
            <Link className="boton boton--claro" to="/entrar">Iniciar sesión</Link>
          </div>
        </section>
      ) : (
        <>
          <section className="tarjeta perfil">
            <span className="perfil__inicial" aria-hidden="true">{usuario.nombre.charAt(0).toUpperCase()}</span>
            <div><p className="perfil__nombre">{usuario.nombre}</p><p className="perfil__email">{usuario.email}</p></div>
          </section>
          <section className={`tarjeta plan ${plan?.pro ? 'plan--pro' : ''}`}>
            <p className="plan__etiqueta">Tu plan</p>
            {plan?.pro ? (
              <>
                <h2 className="plan__nombre">{PLAN.nombrePro}</h2>
                <p>Acceso a las guías de todos los vehículos.{plan.vence ? ` Se renueva el ${new Date(plan.vence).toLocaleDateString('es-CL')}.` : ''}</p>
                {GESTIONAR[Capacitor.getPlatform()] && <a className="enlace" href={GESTIONAR[Capacitor.getPlatform()]} target="_blank" rel="noopener noreferrer">Administrar o cancelar la suscripción</a>}
              </>
            ) : (
              <>
                <h2 className="plan__nombre">Gratis</h2>
                <p>{PLAN.limiteGratis} vehículos por mes. Se renuevan el 1 de {plan ? mesSiguiente(plan.mes) : 'cada mes'}.</p>
                {plan && <Cupos usados={plan.usados.length} />}
                <Link className="boton" to="/planes">Pasar a {PLAN.nombrePro}</Link>
              </>
            )}
            {plan && !plan.pro && plan.usados.length > 0 && <p className="plan__nota">Vehículos de {nombreMes(plan.mes)}: <Link to="/mis-vehiculos">ver en Mis vehículos</Link></p>}
          </section>
        </>
      )}

      <nav className="lista-menu" aria-label="Más opciones">
        <Link to="/ajustes">Ajustes</Link>
        <Link to="/planes">Planes</Link>
        <Link to="/metodo">Cómo hacemos las guías</Link>
        <Link to="/privacidad">Política de privacidad</Link>
        <Link to="/terminos">Términos de uso</Link>
      </nav>

      {usuario && (
        <section className="cuenta__zona">
          <button className="boton boton--claro" onClick={async () => { await proveedor.salir(); ir('/'); }}>Cerrar sesión</button>
          {proveedor.modo === 'prueba' && (
            <button className="enlace" onClick={async () => { await proveedor.simularPro?.(!plan?.pro); await refrescar(); }}>
              Modo de prueba: {plan?.pro ? 'quitar' : 'simular'} {PLAN.nombrePro}
            </button>
          )}
          {borrar === '' && <button className="enlace enlace--peligro" onClick={() => setBorrar('confirmar')}>Eliminar mi cuenta</button>}
          {borrar !== '' && (
            <div className="aviso aviso--bloqueo">
              <p><b>¿Eliminar tu cuenta?</b> Se borran tu perfil y tus vehículos guardados, y no se puede deshacer.
                {plan?.pro && ' La suscripción se cancela aparte, desde tu tienda de aplicaciones.'}</p>
              {error && <p className="alerta">{error}</p>}
              <div className="aviso__acciones">
                <button className="boton boton--peligro" disabled={borrar === 'borrando'} onClick={async () => {
                  setBorrar('borrando'); setError('');
                  try { await proveedor.borrarCuenta(); ir('/'); } catch (e) { setError((e as Error).message); setBorrar('confirmar'); }
                }}>{borrar === 'borrando' ? 'Eliminando…' : 'Sí, eliminar mi cuenta'}</button>
                <button className="boton boton--claro" onClick={() => setBorrar('')}>No, volver</button>
              </div>
            </div>
          )}
        </section>
      )}
      {proveedor.modo === 'prueba' && <p className="cuenta__version">Modo de prueba: las cuentas se guardan solo en este equipo.</p>}
    </div>
  );
}
