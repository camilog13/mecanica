import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, useParams, useSearchParams } from 'react-router';
import SelloEstado from '../componentes/SelloEstado';
import { useTitulo } from '../titulo';
import { COMBUSTIBLE, DIFICULTAD, TIPO_CAJA, conMotor, nombreVehiculo, tiempo, useApi } from '../api';
import FichaMotor from '../componentes/FichaMotor';
import AprieteCulata from '../componentes/AprieteCulata';
import { ESCENAS } from '../escenas';
import { conLbPie, useAjustes } from '../ajustes';
import AccesoVehiculo from '../componentes/AccesoVehiculo';
import { cajasDe, type Guia, type Torque, type Vehiculo } from '../tipos';


export default function VisorGuia() {
  const { gid, vid } = useParams();
  const [q, setQ] = useSearchParams();
  const motorQ = q.get('motor');
  const cajaQ = q.get('caja');
  const consulta = new URLSearchParams();
  if (vid) consulta.set('vehiculo', vid);
  if (motorQ) consulta.set('motor', motorQ);
  if (cajaQ) consulta.set('caja', cajaQ);
  const { datos: g, error } = useApi<Guia>(`/guias/${gid}${consulta.size ? `?${consulta}` : ''}`);
  const { datos: v } = useApi<Vehiculo>(vid ? `/vehiculos/${vid}` : null);
  useTitulo(g ? (v ? `${g.titulo} en ${nombreVehiculo(v)}${g.motor ? ` ${g.motor.nombre}` : ''}` : g.titulo) : null, g?.resumen);
  const [i, setI] = useState(-1); // -1 = antes de empezar
  const [ciclo, setCiclo] = useState(0);
  const [auto, setAuto] = useState(false);
  const [hechos, setHechos] = useState<Set<number>>(new Set());
  const [verIgual, setVerIgual] = useState(false);
  const { segundosAuto } = useAjustes();
  const AUTO_MS = segundosAuto * 1000;

  useEffect(() => { setI(-1); setHechos(new Set()); }, [gid, motorQ, cajaQ]);

  const total = g?.pasos.length ?? 0;
  const ir = useCallback((n: number) => {
    setI(Math.max(-1, Math.min(total - 1, n)));
    setCiclo((c) => c + 1);
    // En celular la escena no queda fija: si quedó fuera de vista, se vuelve a ella al cambiar de paso.
    const esc = document.querySelector('.escenario');
    if (esc && window.matchMedia('(max-width: 960px)').matches) {
      const r = esc.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.5) {
        const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollBy({ top: r.top - 64, behavior: reducir ? 'auto' : 'smooth' });
      }
    }
  }, [total]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'ArrowRight') ir(i + 1);
      if (e.key === 'ArrowLeft') ir(i - 1);
      if (e.key === ' ') { e.preventDefault(); setCiclo((c) => c + 1); }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [i, ir]);

  useEffect(() => {
    if (!auto) return;
    if (i >= total - 1) { setAuto(false); return; }
    const t = setTimeout(() => ir(i + 1), AUTO_MS);
    return () => clearTimeout(t);
  }, [auto, i, total, ir, AUTO_MS]);

  if (error) return <p className="alerta">{error}. <Link to="/">Volver</Link></p>;
  if (!g) return <p className="cargando">Cargando guía…</p>;

  const Escena = ESCENAS[g.escena];
  const paso = i >= 0 ? g.pasos[i] : null;
  const marcarHecho = () => setHechos((h) => { const n = new Set(h); if (n.has(i)) n.delete(i); else n.add(i); return n; });

  return (
    <div className="visor">
      <header className="visor__cabeza">
        <p className="migas">
          {v ? <Link to={conMotor(`/v/${v.id}`, g.motor?.id, g.caja?.id)}>{nombreVehiculo(v)}{g.motor ? ` ${g.motor.nombre}` : ''}{g.caja ? `, ${g.caja.nombre.charAt(0).toLowerCase()}${g.caja.nombre.slice(1)}` : ''}</Link> : <Link to="/guias">Todas las guías</Link>}
        </p>
        <h1 className="visor__titulo">{g.titulo}</h1>
        <dl className="visor__datos">
          <div><dt>Dificultad</dt><dd><span className={`dif dif--${g.dificultad}`} aria-hidden="true"><i /><i /><i /></span>{DIFICULTAD[g.dificultad]}</dd></div>
          <div><dt>Tiempo</dt><dd>{tiempo(g.tiempoMin)}</dd></div>
          <div><dt>Pasos</dt><dd>{total}</dd></div>
          <div><dt>Estado</dt><dd><SelloEstado estado={g.estado} /></dd></div>
        </dl>
      </header>

      {g.noAplica && (
        <div className="aviso aviso--bloqueo">
          <p>{g.noAplica}</p>
          <div className="aviso__acciones">
            {g.alternativa && vid && <Link className="boton" to={conMotor(`/v/${vid}/guia/${g.alternativa.id}`, motorQ, cajaQ)}>Abrir {g.alternativa.titulo.toLowerCase()}</Link>}
            {v && <Link className="boton boton--claro" to={conMotor(`/v/${v.id}`, g.motor?.id, g.caja?.id)}>Ver los trabajos de este vehículo</Link>}
            {!verIgual && <button type="button" className="enlace" onClick={() => setVerIgual(true)}>Ver la guía de todas formas</button>}
          </div>
        </div>
      )}
      {g.necesitaMotor && v && (
        <div className="aviso">
          <p><b>Elige el motor</b> para ver la versión exacta: pasos, capacidades y repuestos pueden cambiar.</p>
          <div className="segmentos">
            {v.motores.map((m) => (
              <button key={m.id} className="segmento" onClick={() => setQ((p) => { p.set('motor', m.id); return p; }, { replace: true })}>
                <span className="segmento__nombre">{m.nombre}</span>
                <span className="segmento__detalle">{COMBUSTIBLE[m.combustible]}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {g.necesitaCaja && !g.necesitaMotor && v && (
        <div className="aviso">
          <p><b>Elige la caja de cambios:</b> este trabajo cambia según la caja.</p>
          <div className="segmentos">
            {cajasDe(v, g.motor?.id).map((c) => (
              <button key={c.id} className="segmento" onClick={() => setQ((p) => { p.set('caja', c.id); return p; }, { replace: true })}>
                <span className="segmento__nombre">{TIPO_CAJA[c.tipo]}</span>
                <span className="segmento__detalle">{c.nombre}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {(!g.noAplica || verIgual) && <AccesoVehiculo vid={vid} nombre={v ? `${nombreVehiculo(v)}` : undefined}>
      <div className="visor__cuerpo">
        <div className="escenario">
          <div className="escenario__lienzo">
            {Escena ? <Escena key={ciclo} paso={paso?.estadoEscena ?? Math.max(0, i)} ciclo={ciclo} /> : <p className="vacio">Esta guía aún no tiene animación.</p>}
            <button className="escenario__repetir" onClick={() => setCiclo((c) => c + 1)} aria-label="Repetir animación" title="Repetir animación (barra espaciadora)">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            {auto && <div className="progreso-auto" key={`${i}-${ciclo}`} style={{ animationDuration: `${AUTO_MS}ms` }} />}
          </div>
          <ol className="pasos-linea" aria-label="Pasos">
            <li><button className={i === -1 ? 'actual' : ''} onClick={() => ir(-1)} aria-label="Antes de empezar" title="Antes de empezar">
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 7v1M12 11v6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
            </button></li>
            {g.pasos.map((p, n) => (
              <li key={n}>
                <button className={`${n === i ? 'actual' : ''} ${hechos.has(n) ? 'hecho' : ''}`} onClick={() => ir(n)} title={p.titulo} aria-label={`Paso ${n + 1}: ${p.titulo}`}>{n + 1}</button>
              </li>
            ))}
          </ol>
        </div>

        <article className="panel" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              {paso ? (
                <>
                  <p className="panel__num"><span>{i + 1}</span> de {total}</p>
                  <h2 className="panel__titulo">{paso.titulo}</h2>
                  {paso.variante && <p className="sello sello--adaptada">Paso específico de este {g.motor ? 'motor' : 'vehículo'}</p>}
                  <ol className="detalle">{paso.detalle.map((d, n) => <li key={n}>{d}</li>)}</ol>
                  {paso.herramientas && <p className="panel__herr"><b>Necesitas</b> {paso.herramientas.join(', ')}</p>}
                  {paso.torque && <CajaTorque t={paso.torque} />}
                  {paso.apriete && <AprieteCulata motor={g.motor ?? null} solo={paso.apriete} />}
                  {paso.advertencia && <p className="nota nota--alerta"><b>Cuidado</b> {paso.advertencia}</p>}
                  {paso.consejo && <p className="nota nota--consejo"><b>Consejo</b> {paso.consejo}</p>}
                  <label className="hecho-check">
                    <input type="checkbox" checked={hechos.has(i)} onChange={marcarHecho} /> Marcar este paso como terminado
                  </label>
                </>
              ) : (
                <AntesDeEmpezar g={g} />
              )}
            </motion.div>
          </AnimatePresence>
        </article>
      </div>

      <div className="mando" role="toolbar" aria-label="Avanzar en la guía">
        <button className="mando__atras" onClick={() => ir(i - 1)} disabled={i < 0} aria-label="Paso anterior">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button className={`mando__auto ${auto ? 'activo' : ''}`} onClick={() => { setAuto(!auto); if (!auto && i < 0) ir(0); }} aria-pressed={auto} title={`Avanza solo cada ${segundosAuto} segundos`}>
          {auto ? 'Pausar' : 'Automático'}
        </button>
        <button className="mando__sigue" onClick={() => ir(i + 1)} disabled={i >= total - 1}>
          {i < 0 ? 'Empezar' : i >= total - 1 ? 'Último paso' : 'Siguiente paso'}
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
      </AccesoVehiculo>}
    </div>
  );
}

function CajaTorque({ t }: { t: Torque }) {
  const { torque } = useAjustes();
  return (
    <div className="torque">
      <div>
        <span className="torque__comp">{t.componente}</span>
        <strong className="torque__valor">{torque === 'ambos' ? conLbPie(t.valor) : t.valor}</strong>
        {t.verificar && <span className="torque__aviso">Valor típico. Confírmalo en el manual de servicio de este modelo.</span>}
        {t.delVehiculo && <span className="torque__aviso">Dato del manual de este vehículo (fuente en la ficha técnica).</span>}
      </div>
    </div>
  );
}

function AntesDeEmpezar({ g }: { g: Guia }) {
  return (
    <div className="antes">
      <p className="panel__num">Antes de empezar</p>
      <p className="antes__resumen">{g.resumen}</p>
      {g.notas?.map((n) => <p key={n} className="nota nota--vehiculo"><b>En este vehículo:</b> {n}</p>)}
      {g.motor && (
        <details open>
          <summary>Ficha del motor {g.motor.nombre}</summary>
          <FichaMotor motor={g.motor} ficha={g.ficha} fuentes={g.fuentesFicha} />
        </details>
      )}
      <details open>
        <summary>Seguridad</summary>
        <ul className="lista lista--alerta">{g.seguridad.map((s) => <li key={s}>{s}</li>)}</ul>
      </details>
      <details>
        <summary>Cuándo cambiarlo</summary>
        <ul className="lista">{g.cuandoCambiar.map((s) => <li key={s}>{s}</li>)}</ul>
      </details>
      <details>
        <summary>Herramientas ({g.herramientas.length})</summary>
        <ul className="lista lista--check">{g.herramientas.map((s) => <li key={s}>{s}</li>)}</ul>
      </details>
      <details>
        <summary>Repuestos ({g.repuestos.length})</summary>
        <ul className="lista lista--check">{g.repuestos.map((s) => <li key={s}>{s}</li>)}</ul>
      </details>
      {g.fuentes && g.fuentes.length > 0 && (
        <details>
          <summary>Fuentes consultadas</summary>
          <ul className="lista">{g.fuentes.map((f) => <li key={f.titulo}>{f.url ? <a href={f.url} target="_blank" rel="noopener noreferrer">{f.titulo}</a> : f.titulo}</li>)}</ul>
        </details>
      )}
      {g.torques.length > 0 && (
        <details>
          <summary>Torques</summary>
          {g.torques.map((t) => <CajaTorque key={t.componente} t={t} />)}
        </details>
      )}
    </div>
  );
}
