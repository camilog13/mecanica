import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { COMBUSTIBLE, rangoAnios, useApi } from '../api';
import { cajasDe, type Vehiculo } from '../tipos';
import { useTitulo } from '../titulo';
import { ajustes } from '../ajustes';

const CLAVE_RECIENTES = 'mecanica:recientes';
export const recordarVehiculo = (id: string) => {
  if (!ajustes().recordarVehiculo) return;
  const prev: string[] = JSON.parse(localStorage.getItem(CLAVE_RECIENTES) ?? '[]');
  localStorage.setItem(CLAVE_RECIENTES, JSON.stringify([id, ...prev.filter((x) => x !== id)].slice(0, 6)));
};

const normal = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
/** Filtra por marca, modelo, generación, motor o combustible. Todas las palabras deben aparecer. */
function filtrar(lista: Vehiculo[], texto: string) {
  const palabras = normal(texto).split(/\s+/).filter(Boolean);
  if (!palabras.length) return lista;
  return lista.filter((v) => {
    const pajar = normal([v.marca, v.modelo, v.generacion, ...v.motores.flatMap((m) => [m.nombre, COMBUSTIBLE[m.combustible]])].join(' '));
    return palabras.every((p) => pajar.includes(p));
  });
}

export default function Inicio() {
  const { datos: todos = [], cargando, error } = useApi<Vehiculo[]>('/vehiculos');
  const [q, setQ] = useSearchParams();
  const camiones = q.get('tipo') === 'camion';
  const vehiculos = useMemo(() => todos.filter((v) => (v.tipo === 'camion') === camiones), [todos, camiones]);
  const palabra = camiones ? 'camión' : 'auto';
  const [marca, setMarca] = useState('');
  const [vid, setVid] = useState('');
  const [anio, setAnio] = useState('');
  const [motor, setMotor] = useState('');
  const [caja, setCaja] = useState('');
  const [busca, setBusca] = useState('');
  const ancho = useAncho();
  useTitulo(camiones ? 'Guías de mecánica para camiones' : null);
  const navegar = useNavigate();

  const marcas = useMemo(() => [...new Set(vehiculos.map((v) => v.marca))].sort((a, b) => a.localeCompare(b, 'es')), [vehiculos]);
  const modelos = vehiculos.filter((v) => v.marca === marca).sort((a, b) => a.modelo.localeCompare(b.modelo, 'es'));
  const elegido = vehiculos.find((v) => v.id === vid);
  const anios = elegido
    ? Array.from({ length: (elegido.anios[1] ?? new Date().getFullYear()) - elegido.anios[0] + 1 }, (_, i) => elegido.anios[0] + i).reverse()
    : [];
  const recientes = (JSON.parse(localStorage.getItem(CLAVE_RECIENTES) ?? '[]') as string[])
    .map((id) => todos.find((v) => v.id === id)).filter((v): v is Vehiculo => !!v);
  const resultados = filtrar(vehiculos, busca);

  const ir = () => {
    if (!elegido) return;
    recordarVehiculo(elegido.id);
    const q = new URLSearchParams();
    if (anio) q.set('anio', anio);
    const m = motor || (elegido.motores.length === 1 ? elegido.motores[0].id : '');
    if (m) q.set('motor', m);
    if (caja) q.set('caja', caja);
    navegar(`/v/${elegido.id}${q.size ? `?${q}` : ''}`);
  };

  return (
    <div className="inicio">
      <section className="portada" aria-labelledby="portada-titulo">
        <div className="portada__marco">
          <div className="tipo-vehiculo" role="radiogroup" aria-label="Tipo de vehículo">
            {[{ v: false, t: 'Autos y camionetas' }, { v: true, t: 'Camiones' }].map((o) => (
              <button key={o.t} type="button" role="radio" aria-checked={camiones === o.v} className="tipo-vehiculo__op"
                onClick={() => { setQ((p) => { if (o.v) p.set('tipo', 'camion'); else p.delete('tipo'); return p; }, { replace: true }); setMarca(''); setVid(''); setAnio(''); setMotor(''); setCaja(''); }}>
                {o.t}
              </button>
            ))}
          </div>
          <h1 id="portada-titulo" className="portada__titulo">¿En qué {palabra} vas a trabajar?</h1>
          <p className="portada__intro">{camiones
            ? 'Camiones livianos, medianos y pesados: frenos de aire, ruedas de 10 pernos, sistemas de 24 V y engrase de chasis.'
            : 'Elige el vehículo y te mostramos las guías paso a paso que corresponden a su motor.'}</p>
          {error && <p className="alerta">No se pudo cargar el catálogo. Revisa la conexión y vuelve a intentar.</p>}
          <form className="selector" aria-busy={cargando} onSubmit={(e) => { e.preventDefault(); ir(); }}>
            <Campo n={1} etiqueta="Marca" valor={marca} vacio="Elige la marca"
              onCambio={(m) => { setMarca(m); setVid(''); setAnio(''); setMotor(''); setCaja(''); }}
              opciones={marcas.map((m) => ({ valor: m, texto: m }))} />
            <Campo n={2} etiqueta="Modelo" valor={vid} vacio="Elige el modelo" bloqueado={!marca ? 'Primero la marca' : ''}
              onCambio={(id) => { setVid(id); setAnio(''); const v = vehiculos.find((x) => x.id === id); const m = v && v.motores.length === 1 ? v.motores[0].id : ''; setMotor(m); const cs = cajasDe(v, m || null); setCaja(cs.length === 1 ? cs[0].id : ''); }}
              opciones={modelos.map((v) => ({ valor: v.id, texto: `${v.modelo} (${v.generacion}, ${rangoAnios(v.anios)})` }))} />
            <Campo n={3} etiqueta="Año" valor={anio} vacio="Elige el año" bloqueado={!elegido ? 'Primero el modelo' : ''} onCambio={setAnio}
              opciones={anios.map((a) => ({ valor: String(a), texto: String(a) }))} />
            <Campo n={4} etiqueta="Motor" valor={motor} vacio="Elige el motor" bloqueado={!elegido ? 'Primero el modelo' : ''} onCambio={(m) => { setMotor(m); const cs = cajasDe(elegido, m || null); setCaja((c) => (cs.length === 1 ? cs[0].id : cs.some((x) => x.id === c) ? c : '')); }}
              opciones={(elegido?.motores ?? []).map((m) => ({ valor: m.id, texto: `${m.nombre}, ${COMBUSTIBLE[m.combustible].toLowerCase()}` }))} />
            <Campo n={5} etiqueta="Caja" valor={caja} vacio="Elige la caja" bloqueado={!elegido ? 'Primero el modelo' : ''} onCambio={setCaja}
              opciones={cajasDe(elegido, motor || null).map((c) => ({ valor: c.id, texto: c.nombre }))} />
            <button className="boton boton--grande selector__ir" disabled={!elegido}>Ver guías de este {palabra}</button>
            {!elegido && <p className="selector__ayuda">Con marca y modelo basta para empezar. Año, motor y caja afinan los pasos y los datos.</p>}
          </form>
        </div>
      </section>

      {recientes.length > 0 && (
        <section className="bloque" aria-labelledby="recientes-titulo">
          <h2 id="recientes-titulo" className="bloque__titulo">Seguir donde quedaste</h2>
          <ul className="recientes">
            {recientes.map((v) => (
              <li key={v.id}>
                <Link to={`/v/${v.id}`} onClick={() => recordarVehiculo(v.id)}>
                  <span className="recientes__marca">{v.marca}</span>
                  <span className="recientes__modelo">{v.modelo}</span>
                  <span className="recientes__gen">{v.generacion}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="como" aria-labelledby="como-titulo">
        <h2 id="como-titulo" className="como__titulo">Así funciona</h2>
        <ol className="como__pasos">
          <li><b>Elige el vehículo.</b> Marca, modelo, motor y caja. Con eso sabemos si lleva correa o cadena, disco o tambor, caja mecánica o automática.</li>
          <li><b>Elige el trabajo.</b> Solo ves las guías que corresponden a ese vehículo, con los datos de su ficha cuando existen.</li>
          <li><b>Sigue la animación.</b> Cada paso muestra qué soltar, en qué orden y con qué torque. Puedes avanzar solo o en modo automático.</li>
        </ol>
        <p className="como__mas"><Link to="/metodo">Cómo investigamos y revisamos cada guía</Link></p>
      </section>

      <section className="bloque" aria-labelledby="catalogo-titulo">
        <div className="bloque__cabeza">
          <h2 id="catalogo-titulo" className="bloque__titulo">Catálogo <span className="bloque__cuenta">{vehiculos.length} modelos de {marcas.length} marcas</span></h2>
          <label className="buscador">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
            <input type="search" placeholder={camiones ? 'FH, Actros, NPR, Cummins…' : 'Hilux, Corolla 1.8, diésel…'} value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar por marca, modelo, motor o combustible" />
          </label>
        </div>
        {busca && resultados.length === 0 && <p className="vacio">Ningún modelo coincide con “{busca}”. Prueba solo con la marca o el modelo.</p>}
        <div className="marcas">
          {marcas.filter((m) => resultados.some((v) => v.marca === m)).map((m) => (
            <details key={m} className="marcas__grupo" open={ancho || !!busca}>
              <summary><h3>{m}</h3><span className="marcas__n">{resultados.filter((v) => v.marca === m).length}</span></summary>
              <ul>
                {resultados.filter((v) => v.marca === m).map((v) => (
                  <li key={v.id}>
                    <Link to={`/v/${v.id}`} onClick={() => recordarVehiculo(v.id)}>{v.modelo}</Link>
                    <span>{rangoAnios(v.anios)}</span>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

/** Un campo del selector: etiqueta visible arriba y un select nativo, conocido en cualquier teléfono. */
function Campo({ n, etiqueta, valor, vacio, opciones, onCambio, bloqueado = '' }: {
  n: number; etiqueta: string; valor: string; vacio: string; bloqueado?: string;
  opciones: { valor: string; texto: string }[]; onCambio: (v: string) => void;
}) {
  const id = `campo-${etiqueta.toLowerCase()}`;
  return (
    <div className={`campo${valor ? ' campo--listo' : ''}${bloqueado ? ' campo--off' : ''}`}>
      <label htmlFor={id}><span className="campo__n" aria-hidden="true">{n}</span>{etiqueta}</label>
      <select id={id} value={valor} disabled={!!bloqueado} onChange={(e) => onCambio(e.target.value)}>
        <option value="">{bloqueado || vacio}</option>
        {opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
      </select>
    </div>
  );
}

/** En celular el catálogo parte plegado por marca; en pantallas anchas, abierto. */
function useAncho() {
  const consulta = '(min-width: 641px)';
  const [ancho, setAncho] = useState(() => typeof window === 'undefined' || window.matchMedia(consulta).matches);
  useEffect(() => {
    const mq = window.matchMedia(consulta);
    const cambio = () => setAncho(mq.matches);
    mq.addEventListener('change', cambio);
    return () => mq.removeEventListener('change', cambio);
  }, []);
  return ancho;
}
