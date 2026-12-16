import { Link, useParams, useSearchParams } from 'react-router';
import { CARROCERIA, COMBUSTIBLE, SUSPENSION, conMotor, rangoAnios, useApi } from '../api';
import TarjetaGuia from '../componentes/TarjetaGuia';
import FichaMotor from '../componentes/FichaMotor';
import type { Sistema, VehiculoConGuias } from '../tipos';

export default function PaginaVehiculo() {
  const { vid } = useParams();
  const [q, setQ] = useSearchParams();
  const motorQ = q.get('motor');
  const { datos: v, error } = useApi<VehiculoConGuias>(conMotor(`/vehiculos/${vid}`, motorQ));
  const { datos: sistemas = [] } = useApi<Sistema[]>('/sistemas');
  if (error) return <p className="alerta">{error}. <Link to="/">Elegir otro vehículo</Link></p>;
  if (!v) return <p className="cargando">Cargando vehículo…</p>;

  const motor = v.motores.find((m) => m.id === v.motorElegido);
  const elegir = (id: string) => setQ((p) => { p.set('motor', id); return p; });

  return (
    <div>
      <div className="ficha-vehiculo">
        <div>
          <p className="sobretitulo">{v.marca}</p>
          <h1>{v.modelo}</h1>
          <p>{v.generacion} · {rangoAnios(v.anios)}{q.get('anio') && ` · Año ${q.get('anio')}`} · Tracción {v.traccion?.toLowerCase()}</p>
          <p className="ficha-vehiculo__datos">
            {v.carroceria && <span>{CARROCERIA[v.carroceria] ?? v.carroceria}</span>}
            {v.suspensionDelantera && <span>Suspensión delantera {SUSPENSION[v.suspensionDelantera] ?? v.suspensionDelantera}</span>}
            {v.frenoTrasero && <span>Frenos traseros de {v.frenoTrasero}</span>}
          </p>
        </div>
        <Link to="/" className="boton boton--sec">Cambiar vehículo</Link>
      </div>

      <section className={`motor-sel ${!motor ? 'motor-sel--pendiente' : ''}`} aria-label="Motor">
        <p className="motor-sel__titulo">{motor ? 'Motor' : 'Elige el motor: cada motor puede cambiar el procedimiento, los repuestos y las capacidades'}</p>
        <div className="chips">
          {v.motores.map((m) => (
            <button key={m.id} className={`chip chip--motor ${m.id === v.motorElegido ? 'activo' : ''}`} onClick={() => elegir(m.id)}>
              {m.nombre} <small>{COMBUSTIBLE[m.combustible]}{m.cilindros ? ` · ${m.cilindros} cil.` : ''}</small>
            </button>
          ))}
        </div>
        {motor && <FichaMotor motor={motor} compacta />}
      </section>

      {sistemas.map((s) => {
        const todas = v.guias.filter((g) => g.sistema === s.id);
        // Si una guía no aplica pero hay otra que sí, se muestra solo la que sirve para este vehículo.
        const guias = todas.filter((g) => !(g.noAplica && g.alternativa)).sort((a, b) => Number(!!a.noAplica) - Number(!!b.noAplica));
        const sinGuia = s.piezas.filter((p) => !todas.some((g) => g.pieza === p));
        return (
          <section key={s.id} className="sistema">
            <h2><span aria-hidden="true">{s.icono}</span> {s.nombre}</h2>
            <div className="rejilla">
              {guias.map((g) => <TarjetaGuia key={g.id} g={g} vid={v.id} motor={v.motorElegido} />)}
              {sinGuia.map((p) => (
                <div key={p} className="tarjeta tarjeta--pendiente" title="Guía en preparación">
                  <span className="tarjeta__pieza">{p}</span>
                  <strong className="tarjeta__titulo">Cambio de {p.toLowerCase()}</strong>
                  <span className="tarjeta__meta">Guía en preparación</span>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
