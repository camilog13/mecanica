import { Link, useParams, useSearchParams } from 'react-router';
import { CARROCERIA, CLASE_CAMION, COMBUSTIBLE, SUSPENSION, TIPO_CAJA, conMotor, rangoAnios, useApi } from '../api';
import TarjetaGuia from '../componentes/TarjetaGuia';
import FichaMotor from '../componentes/FichaMotor';
import { cajasDe, type Sistema, type VehiculoConGuias } from '../tipos';
import { useTitulo } from '../titulo';
import { useEffect } from 'react';
import { anotarReciente } from '../recientes';
import { useCuenta } from '../cuenta/contexto';
import { PLAN } from '../cuenta/config';

export default function PaginaVehiculo() {
  const { vid } = useParams();
  const [q, setQ] = useSearchParams();
  const motorQ = q.get('motor');
  const cajaQ = q.get('caja');
  const { datos: v, error } = useApi<VehiculoConGuias>(conMotor(`/vehiculos/${vid}`, motorQ, cajaQ));
  const { datos: sistemas = [] } = useApi<Sistema[]>('/sistemas');
  useTitulo(v ? `${v.marca} ${v.modelo} ${v.generacion ?? ''}: guías de mantención y reparación`.replace(/\s+:/, ':') : null,
    v ? `Guías paso a paso para ${v.marca} ${v.modelo} (${rangoAnios(v.anios)}): frenos, motor, suspensión, refrigeración y más, adaptadas a su motor y caja.` : undefined);
  useEffect(() => {
    if (v) anotarReciente({ vid: v.id, nombre: `${v.marca} ${v.modelo}${v.generacion ? ` ${v.generacion}` : ''}`, motor: v.motorElegido, caja: v.cajaElegida });
  }, [v]);
  if (error) return <div className="vacio"><p>No encontramos ese vehículo.</p><Link className="boton" to="/">Elegir otro vehículo</Link></div>;
  if (!v) return <p className="cargando">Cargando vehículo…</p>;

  const motor = v.motores.find((m) => m.id === v.motorElegido);
  const elegir = (id: string) => setQ((p) => {
    p.set('motor', id);
    // Si la caja elegida no existe con este motor, se quita para no mostrar una combinación imposible.
    if (p.get('caja') && !cajasDe(v, id).some((c) => c.id === p.get('caja'))) p.delete('caja');
    return p;
  }, { replace: true });
  const elegirCaja = (id: string) => setQ((p) => { p.set('caja', id); return p; }, { replace: true });
  const cajas = cajasDe(v, v.motorElegido);
  const caja = cajas.find((c) => c.id === v.cajaElegida);
  const grupos = sistemas.map((s) => {
    const todas = v.guias.filter((g) => g.sistema === s.id);
    // Si una guía no aplica pero hay otra que sí, se muestra solo la que sirve para este vehículo.
    const guias = todas.filter((g) => !(g.noAplica && g.alternativa)).sort((a, b) => Number(!!a.noAplica) - Number(!!b.noAplica));
    // Un camión tiene su propia lista de trabajos; los de auto no se muestran como pendientes.
    const lista = v.tipo === 'camion' ? s.piezasCamion ?? [] : s.piezas;
    const pendientes = lista.filter((p) => !todas.some((g) => g.pieza === p));
    return { s, guias, pendientes };
  }).filter((x) => x.guias.length || x.pendientes.length);
  const disponibles = v.guias.filter((g) => !g.noAplica).length;

  return (
    <div className="vehiculo">
      <header className="placa">
        <div className="placa__id">
          <span className="placa__marca">{v.marca}</span>
          <h1 className="placa__modelo">{v.modelo}</h1>
          <p className="placa__gen">{v.generacion}, {rangoAnios(v.anios)}{q.get('anio') && `. Año ${q.get('anio')}`}</p>
        </div>
        <ul className="placa__datos" aria-label="Características">
          {v.tipo === 'camion' && v.clase ? <li>{CLASE_CAMION[v.clase]}</li> : v.carroceria && <li>{CARROCERIA[v.carroceria] ?? v.carroceria}</li>}
          {v.frenos === 'aire' && <li>Frenos de aire</li>}
          {v.voltaje === 24 && <li>Sistema de 24 V</li>}
          {v.traccion && <li>Tracción {v.traccion.toLowerCase()}</li>}
          {v.suspensionDelantera && <li>Suspensión delantera {SUSPENSION[v.suspensionDelantera] ?? v.suspensionDelantera}</li>}
          {v.frenoTrasero && <li>Frenos traseros de {v.frenoTrasero}</li>}
        </ul>
        <Link to="/" className="placa__cambiar">Cambiar vehículo</Link>
      </header>
      <EstadoAcceso vid={v.id} />

      <section className={`motor ${!motor ? 'motor--pendiente' : ''}`} aria-labelledby="motor-titulo">
        <h2 id="motor-titulo" className="motor__titulo">{motor ? 'Motor' : 'Elige el motor para ver pasos, repuestos y capacidades exactos'}</h2>
        <div className="segmentos" role="radiogroup" aria-labelledby="motor-titulo">
          {v.motores.map((m) => (
            <button key={m.id} role="radio" aria-checked={m.id === v.motorElegido} className="segmento" onClick={() => elegir(m.id)}>
              <span className="segmento__nombre">{m.nombre}</span>
              <span className="segmento__detalle">{COMBUSTIBLE[m.combustible]}{m.cilindros ? `, ${m.cilindros} cilindros` : ''}</span>
            </button>
          ))}
        </div>
        {motor && <FichaMotor motor={motor} compacta ficha={v.fichaElegida && Object.keys(v.fichaElegida.ficha).length ? v.fichaElegida.ficha : null} fuentes={v.fichaElegida?.fuentes} />}
        {cajas.length > 0 && (
          <div className="caja-elige">
            <h3 id="caja-titulo" className="motor__titulo">{caja ? 'Caja de cambios' : 'Elige la caja de cambios'}</h3>
            <div className="segmentos" role="radiogroup" aria-labelledby="caja-titulo">
              {cajas.map((c) => (
                <button key={c.id} role="radio" aria-checked={c.id === v.cajaElegida} className="segmento" onClick={() => elegirCaja(c.id)}>
                  <span className="segmento__nombre">{TIPO_CAJA[c.tipo]}</span>
                  <span className="segmento__detalle">{c.nombre}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <nav className="sistemas-nav" aria-label="Sistemas">
        {grupos.map(({ s, guias }) => (
          <a key={s.id} href={`#sis-${s.id}`}>{s.nombre}<span>{guias.filter((g) => !g.noAplica).length}</span></a>
        ))}
      </nav>
      <p className="vehiculo__resumen">{disponibles} trabajos con guía para este {motor ? 'motor' : 'vehículo'}.</p>

      {grupos.map(({ s, guias, pendientes }) => (
        <section key={s.id} id={`sis-${s.id}`} className="sistema">
          <h2 className="sistema__titulo">{s.nombre}</h2>
          <ul className="filas">
            {guias.map((g) => <TarjetaGuia key={g.id} g={g} vid={v.id} motor={v.motorElegido} caja={v.cajaElegida} />)}
          </ul>
          {pendientes.length > 0 && <p className="sistema__pendientes">En preparación: {pendientes.join(', ')}.</p>}
        </section>
      ))}
    </div>
  );
}

/** Le dice al usuario si este vehículo ya está incluido en su mes o si abrir una guía gastará un cupo. */
function EstadoAcceso({ vid }: { vid: string }) {
  const { listo, usuario, plan, tieneAcceso, quedan } = useCuenta();
  if (!listo) return null;
  if (!usuario) return <p className="franja">Las guías completas son gratis para {PLAN.limiteGratis} vehículos al mes. <Link to="/registro">Crea tu cuenta</Link></p>;
  if (plan?.pro) return null;
  if (tieneAcceso(vid)) return <p className="franja franja--ok">Este vehículo ya está incluido en tu mes. Puedes abrir todas sus guías.</p>;
  if (quedan > 0) return <p className="franja">Al abrir una guía, este vehículo usará 1 de tus {quedan} vehículos gratis que quedan este mes.</p>;
  return <p className="franja franja--tope">Ya usaste tus vehículos gratis de este mes. <Link to="/planes">Ver {PLAN.nombrePro}</Link></p>;
}
