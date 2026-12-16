import { Link, useParams, useSearchParams } from 'react-router';
import { nombreVehiculo, rangoAnios, useApi } from '../api';
import TarjetaGuia from '../componentes/TarjetaGuia';
import type { Sistema, VehiculoConGuias } from '../tipos';

export default function PaginaVehiculo() {
  const { vid } = useParams();
  const [q] = useSearchParams();
  const { datos: v, error } = useApi<VehiculoConGuias>(`/vehiculos/${vid}`);
  const { datos: sistemas = [] } = useApi<Sistema[]>('/sistemas');
  if (error) return <p className="alerta">{error}. <Link to="/">Elegir otro vehículo</Link></p>;
  if (!v) return <p className="cargando">Cargando vehículo…</p>;

  const extra = [q.get('anio'), q.get('motor')].filter(Boolean).join(' · ');
  return (
    <div>
      <div className="ficha-vehiculo">
        <div>
          <p className="sobretitulo">{v.marca}</p>
          <h1>{v.modelo}</h1>
          <p>{v.generacion} · {rangoAnios(v.anios)}{extra && ` · ${extra}`} · Tracción {v.traccion?.toLowerCase()}</p>
          <p className="motores">{v.motores.map((m) => <span key={m} className="chip chip--chico">{m}</span>)}</p>
        </div>
        <Link to="/" className="boton boton--sec">Cambiar vehículo</Link>
      </div>

      {sistemas.map((s) => {
        const guias = v.guias.filter((g) => g.sistema === s.id);
        const sinGuia = s.piezas.filter((p) => !guias.some((g) => g.pieza === p));
        return (
          <section key={s.id} className="sistema">
            <h2><span aria-hidden="true">{s.icono}</span> {s.nombre}</h2>
            <div className="rejilla">
              {guias.map((g) => <TarjetaGuia key={g.id} g={g} vid={v.id} />)}
              {sinGuia.map((p) => (
                <div key={p} className="tarjeta tarjeta--pendiente" title="Guía en preparación">
                  <span className="tarjeta__pieza">{p}</span>
                  <strong className="tarjeta__titulo">Cambio de {p.toLowerCase()}</strong>
                  <span className="tarjeta__meta">Guía en preparación para el {nombreVehiculo(v)}</span>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
