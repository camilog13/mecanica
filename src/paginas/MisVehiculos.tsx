// Pestaña Mis vehículos: los del mes (plan gratis) y los abiertos recientemente en este equipo.
import { useState } from 'react';
import { Link } from 'react-router';
import { useApi, conMotor } from '../api';
import { useCuenta } from '../cuenta/contexto';
import { PLAN } from '../cuenta/config';
import { Cupos, nombreMes } from '../componentes/AccesoVehiculo';
import { borrarRecientes, recientes } from '../recientes';
import type { Vehiculo } from '../tipos';
import { useTitulo } from '../titulo';

export default function MisVehiculos() {
  useTitulo('Mis vehículos');
  const { usuario, plan } = useCuenta();
  const { datos: vehiculos = [] } = useApi<Vehiculo[]>('/vehiculos');
  const [lista, setLista] = useState(recientes);
  const nombre = (vid: string) => { const v = vehiculos.find((x) => x.id === vid); return v ? `${v.marca} ${v.modelo}${v.generacion ? ` ${v.generacion}` : ''}` : vid; };

  return (
    <div className="cuenta">
      <h1 className="titulo-pagina">Mis vehículos</h1>
      {usuario && plan && !plan.pro && (
        <section className="tarjeta">
          <h2 className="tarjeta__titulo">Tus vehículos de {nombreMes(plan.mes)}</h2>
          <Cupos usados={plan.usados.length} />
          {plan.usados.length === 0 ? <p>Todavía no usas ninguno. Elige un vehículo y abre una de sus guías.</p> : (
            <ul className="lista-vehiculos">{plan.usados.map((vid) => <li key={vid}><Link to={`/v/${vid}`}>{nombre(vid)}</Link></li>)}</ul>
          )}
          {plan.usados.length >= PLAN.limiteGratis && <Link className="boton" to="/planes">Abrir todos con {PLAN.nombrePro}</Link>}
        </section>
      )}
      {!usuario && <p className="franja">Crea tu cuenta gratis para abrir las guías completas de {PLAN.limiteGratis} vehículos al mes. <Link to="/registro">Crear cuenta</Link></p>}

      <section className="tarjeta">
        <h2 className="tarjeta__titulo">Vistos hace poco</h2>
        {lista.length === 0 ? (
          <div className="vacio vacio--suave"><p>Aquí aparecerán los vehículos que abras.</p><Link className="boton" to="/">Elegir un vehículo</Link></div>
        ) : (
          <>
            <ul className="lista-vehiculos">
              {lista.map((r) => <li key={r.vid}><Link to={conMotor(`/v/${r.vid}`, r.motor, r.caja)}>{r.nombre}</Link></li>)}
            </ul>
            <button className="enlace" onClick={() => { borrarRecientes(); setLista([]); }}>Borrar la lista</button>
          </>
        )}
      </section>
    </div>
  );
}
