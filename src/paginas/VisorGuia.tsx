import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, useParams, useSearchParams } from 'react-router';
import SelloEstado from '../componentes/SelloEstado';
import { COMBUSTIBLE, DIFICULTAD, conMotor, nombreVehiculo, tiempo, useApi } from '../api';
import FichaMotor from '../componentes/FichaMotor';
import { ESCENAS } from '../escenas';
import type { Guia, Torque, Vehiculo } from '../tipos';

const AUTO_MS = 9000;

export default function VisorGuia() {
  const { gid, vid } = useParams();
  const [q, setQ] = useSearchParams();
  const motorQ = q.get('motor');
  const consulta = new URLSearchParams();
  if (vid) consulta.set('vehiculo', vid);
  if (motorQ) consulta.set('motor', motorQ);
  const { datos: g, error } = useApi<Guia>(`/guias/${gid}${consulta.size ? `?${consulta}` : ''}`);
  const { datos: v } = useApi<Vehiculo>(vid ? `/vehiculos/${vid}` : null);
  const [i, setI] = useState(-1); // -1 = antes de empezar
  const [ciclo, setCiclo] = useState(0);
  const [auto, setAuto] = useState(false);
  const [hechos, setHechos] = useState<Set<number>>(new Set());

  useEffect(() => { setI(-1); setHechos(new Set()); }, [gid, motorQ]);

  const total = g?.pasos.length ?? 0;
  const ir = useCallback((n: number) => {
    setI(Math.max(-1, Math.min(total - 1, n)));
    setCiclo((c) => c + 1);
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
  }, [auto, i, total, ir]);

  if (error) return <p className="alerta">{error}. <Link to="/">Volver</Link></p>;
  if (!g) return <p className="cargando">Cargando guía…</p>;

  const Escena = ESCENAS[g.escena];
  const paso = i >= 0 ? g.pasos[i] : null;
  const marcarHecho = () => setHechos((h) => { const n = new Set(h); if (n.has(i)) n.delete(i); else n.add(i); return n; });

  return (
    <div className="visor">
      <div className="visor__cabecera">
        <div>
          <p className="migas">
            {v ? <Link to={conMotor(`/v/${v.id}`, g.motor?.id)}>{nombreVehiculo(v)}</Link> : <Link to="/guias">Guías</Link>} / {g.pieza}
          </p>
          <h1>{g.titulo}{v && <span className="visor__auto"> · {nombreVehiculo(v)}{g.motor && ` ${g.motor.nombre}`}</span>}</h1>
        </div>
        <div className="visor__meta">
          <span className={`dif dif--${g.dificultad}`}><i /><i /><i /> {DIFICULTAD[g.dificultad]}</span>
          <span>⏱ {tiempo(g.tiempoMin)}</span>
          <SelloEstado estado={g.estado} />
        </div>
      </div>

      {g.noAplica && (
        <p className="alerta">
          {g.noAplica}
          {g.alternativa && vid && <> <Link to={conMotor(`/v/${vid}/guia/${g.alternativa.id}`, motorQ)}>Abrir: {g.alternativa.titulo} →</Link></>}
        </p>
      )}
      {g.necesitaMotor && v && (
        <div className="motor-aviso">
          <b>Elige el motor</b> para ver la versión exacta de esta guía (capacidades, pasos y repuestos pueden cambiar).
          <div className="chips">
            {v.motores.map((m) => (
              <button key={m.id} className="chip chip--motor" onClick={() => setQ((p) => { p.set('motor', m.id); return p; })}>
                {m.nombre} <small>{COMBUSTIBLE[m.combustible]}</small>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="visor__cuerpo">
        <div className="escenario">
          <div className="escenario__lienzo">
            {Escena ? <Escena key={ciclo} paso={paso?.estadoEscena ?? Math.max(0, i)} ciclo={ciclo} /> : <p className="vacio">Esta guía aún no tiene animación.</p>}
          </div>
          <div className="controles">
            <button className="boton boton--sec" onClick={() => ir(i - 1)} disabled={i < 0} aria-label="Paso anterior">◀ Anterior</button>
            <button className="boton boton--icono" onClick={() => setCiclo((c) => c + 1)} title="Repetir animación (barra espaciadora)">↻ Repetir</button>
            <button className={`boton boton--icono ${auto ? 'activo' : ''}`} onClick={() => { setAuto(!auto); if (!auto && i < 0) ir(0); }} title="Avanza solo cada 9 segundos">
              {auto ? '⏸ Pausar' : '▶ Automático'}
            </button>
            <button className="boton" onClick={() => ir(i + 1)} disabled={i >= total - 1}>{i < 0 ? 'Empezar ▶' : 'Siguiente ▶'}</button>
          </div>
          <ol className="linea-pasos" aria-label="Pasos">
            <li><button className={i === -1 ? 'actual' : ''} onClick={() => ir(-1)} title="Antes de empezar">i</button></li>
            {g.pasos.map((p, n) => (
              <li key={n}>
                <button className={`${n === i ? 'actual' : ''} ${hechos.has(n) ? 'hecho' : ''}`} onClick={() => ir(n)} title={p.titulo}>{n + 1}</button>
              </li>
            ))}
          </ol>
          {auto && <div className="progreso-auto" key={`${i}-${ciclo}`} style={{ animationDuration: `${AUTO_MS}ms` }} />}
        </div>

        <aside className="panel">
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
              {paso ? (
                <>
                  <p className="panel__num">Paso {i + 1} de {total}</p>
                  <h2>{paso.titulo}{paso.variante && <span className="sello paso-variante">Específico de este {g.motor ? 'motor' : 'vehículo'}</span>}</h2>
                  <ol className="detalle">{paso.detalle.map((d, n) => <li key={n}>{d}</li>)}</ol>
                  {paso.herramientas && (
                    <p className="panel__herr"><b>Necesitas:</b> {paso.herramientas.join(', ')}</p>
                  )}
                  {paso.torque && <CajaTorque t={paso.torque} />}
                  {paso.advertencia && <p className="nota nota--alerta"><b>Cuidado:</b> {paso.advertencia}</p>}
                  {paso.consejo && <p className="nota nota--consejo"><b>Consejo:</b> {paso.consejo}</p>}
                  <label className="hecho-check">
                    <input type="checkbox" checked={hechos.has(i)} onChange={marcarHecho} /> Paso terminado
                  </label>
                </>
              ) : (
                <AntesDeEmpezar g={g} />
              )}
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>
    </div>
  );
}

function CajaTorque({ t }: { t: Torque }) {
  return (
    <div className="torque">
      <span className="torque__icono" aria-hidden="true">⟳</span>
      <div>
        <span className="torque__comp">{t.componente}</span>
        <strong className="torque__valor">{t.valor}</strong>
        {t.verificar && <span className="torque__aviso">Valor típico. Confírmalo en el manual de servicio de este modelo.</span>}
      </div>
    </div>
  );
}

function AntesDeEmpezar({ g }: { g: Guia }) {
  return (
    <div className="antes">
      <p className="panel__num">Antes de empezar</p>
      <p className="antes__resumen">{g.resumen}</p>
      {g.notas?.map((n) => <p key={n} className="nota nota--vehiculo"><b>Para este {g.motor ? 'motor' : 'vehículo'}:</b> {n}</p>)}
      {g.motor && (
        <details open>
          <summary>Ficha del motor {g.motor.nombre}</summary>
          <FichaMotor motor={g.motor} />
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
