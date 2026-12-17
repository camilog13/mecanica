// Control de acceso a las guías de un vehículo según el plan:
// sin cuenta pide registrarse; en el plan gratis gasta uno de los vehículos del mes; Pro abre todo.
import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { useCuenta } from '../cuenta/contexto';
import { PLAN } from '../cuenta/config';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const nombreMes = (mes: string) => MESES[Number(mes.slice(5, 7)) - 1] ?? '';
export const mesSiguiente = (mes: string) => MESES[Number(mes.slice(5, 7)) % 12];

export default function AccesoVehiculo({ vid, nombre, children }: { vid?: string; nombre?: string; children: ReactNode }) {
  const { listo, usuario, plan, tieneAcceso, quedan, usarVehiculo } = useCuenta();
  const { pathname, search } = useLocation();
  const [error, setError] = useState('');
  const [usando, setUsando] = useState(false);
  const volver = encodeURIComponent(pathname + search);

  if (!listo) return <p className="cargando">Revisando tu cuenta…</p>;
  if (!usuario) {
    return (
      <section className="acceso">
        <h2 className="acceso__titulo">Crea tu cuenta gratis para seguir</h2>
        <p>Con la cuenta gratis abres las guías completas de {PLAN.limiteGratis} vehículos distintos cada mes. Con {PLAN.nombrePro}, todos.</p>
        <div className="acceso__botones">
          <Link className="boton boton--grande" to={`/registro?volver=${volver}`}>Crear cuenta gratis</Link>
          <Link className="boton boton--claro" to={`/entrar?volver=${volver}`}>Ya tengo cuenta</Link>
        </div>
      </section>
    );
  }
  if (!vid || tieneAcceso(vid)) return <>{children}</>;
  if (!plan) return <p className="alerta">No pudimos revisar tu plan. Revisa tu conexión y vuelve a intentar.</p>;

  if (quedan > 0) {
    const n = plan.usados.length + 1;
    return (
      <section className="acceso">
        <h2 className="acceso__titulo">¿Usar este vehículo este mes?</h2>
        <p>
          {nombre ? <b>{nombre}</b> : 'Este vehículo'} será tu vehículo {n} de {PLAN.limiteGratis} de {nombreMes(plan.mes)}. Desde ahora y hasta fin de mes
          puedes abrir todas sus guías las veces que quieras.
        </p>
        <Cupos usados={plan.usados.length} />
        {error && <p className="alerta">{error}</p>}
        <div className="acceso__botones">
          <button className="boton boton--grande" disabled={usando} onClick={async () => {
            setUsando(true); setError('');
            try { await usarVehiculo(vid); } catch (e) { setError((e as Error).message); } finally { setUsando(false); }
          }}>{usando ? 'Un momento…' : 'Usar este vehículo'}</button>
          <Link className="boton boton--claro" to="/planes">Ver {PLAN.nombrePro}</Link>
        </div>
      </section>
    );
  }
  return (
    <section className="acceso acceso--tope">
      <h2 className="acceso__titulo">Ya usaste tus {PLAN.limiteGratis} vehículos de {nombreMes(plan.mes)}</h2>
      <p>Tus vehículos gratis se renuevan el 1 de {mesSiguiente(plan.mes)}. Con {PLAN.nombrePro} abres las guías de todos los vehículos, sin límite.</p>
      <Cupos usados={plan.usados.length} />
      <div className="acceso__botones">
        <Link className="boton boton--grande" to="/planes">Ver {PLAN.nombrePro}</Link>
        <Link className="boton boton--claro" to="/mis-vehiculos">Ir a mis vehículos</Link>
      </div>
    </section>
  );
}

/** Cupos del mes dibujados como fichas. */
export function Cupos({ usados }: { usados: number }) {
  return (
    <p className="cupos" aria-label={`${usados} de ${PLAN.limiteGratis} vehículos usados este mes`}>
      {Array.from({ length: PLAN.limiteGratis }, (_, k) => <span key={k} className={k < usados ? 'cupo cupo--usado' : 'cupo'} />)}
      <span className="cupos__texto">{usados} de {PLAN.limiteGratis} usados</span>
    </p>
  );
}
