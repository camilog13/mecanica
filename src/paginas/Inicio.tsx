import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { COMBUSTIBLE, rangoAnios, useApi } from '../api';
import type { Vehiculo } from '../tipos';

const CLAVE_RECIENTES = 'mecanica:recientes';
export const recordarVehiculo = (id: string) => {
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
  const { datos: vehiculos = [], cargando, error } = useApi<Vehiculo[]>('/vehiculos');
  const [marca, setMarca] = useState('');
  const [vid, setVid] = useState('');
  const [anio, setAnio] = useState('');
  const [motor, setMotor] = useState('');
  const [busca, setBusca] = useState('');
  const ancho = useAncho();
  const navegar = useNavigate();

  const marcas = useMemo(() => [...new Set(vehiculos.map((v) => v.marca))].sort((a, b) => a.localeCompare(b, 'es')), [vehiculos]);
  const modelos = vehiculos.filter((v) => v.marca === marca).sort((a, b) => a.modelo.localeCompare(b.modelo, 'es'));
  const elegido = vehiculos.find((v) => v.id === vid);
  const anios = elegido
    ? Array.from({ length: (elegido.anios[1] ?? new Date().getFullYear()) - elegido.anios[0] + 1 }, (_, i) => elegido.anios[0] + i).reverse()
    : [];
  const recientes = (JSON.parse(localStorage.getItem(CLAVE_RECIENTES) ?? '[]') as string[])
    .map((id) => vehiculos.find((v) => v.id === id)).filter((v): v is Vehiculo => !!v);
  const resultados = filtrar(vehiculos, busca);

  const ir = () => {
    if (!elegido) return;
    recordarVehiculo(elegido.id);
    const q = new URLSearchParams();
    if (anio) q.set('anio', anio);
    const m = motor || (elegido.motores.length === 1 ? elegido.motores[0].id : '');
    if (m) q.set('motor', m);
    navegar(`/v/${elegido.id}${q.size ? `?${q}` : ''}`);
  };

  return (
    <div className="inicio">
      <section className="portada" aria-labelledby="portada-titulo">
        <div className="portada__marco">
          <p id="portada-titulo" className="portada__intro">Guías paso a paso para el taller, adaptadas a cada marca, modelo y motor.</p>
          {error && <p className="alerta">No se pudo cargar el catálogo. Revisa la conexión y vuelve a intentar.</p>}
          <form className="frase" aria-busy={cargando} onSubmit={(e) => { e.preventDefault(); ir(); }}>
            <span className="frase__texto">Hoy trabajo en un</span>
            <Hueco etiqueta="Marca" valor={marca} vacio="marca" onCambio={(m) => { setMarca(m); setVid(''); setAnio(''); setMotor(''); }}
              opciones={marcas.map((m) => ({ valor: m, texto: m }))} />
            <Hueco etiqueta="Modelo" valor={vid} vacio="modelo" deshabilitado={!marca}
              onCambio={(id) => { setVid(id); setAnio(''); const v = vehiculos.find((x) => x.id === id); setMotor(v && v.motores.length === 1 ? v.motores[0].id : ''); }}
              opciones={modelos.map((v) => ({ valor: v.id, texto: v.modelo, detalle: `${v.generacion}, ${rangoAnios(v.anios)}` }))} />
            <span className="frase__texto">del año</span>
            <Hueco etiqueta="Año" valor={anio} vacio="año" deshabilitado={!elegido} onCambio={setAnio}
              opciones={anios.map((a) => ({ valor: String(a), texto: String(a) }))} />
            <span className="frase__texto">con motor</span>
            <Hueco etiqueta="Motor" valor={motor} vacio="motor" deshabilitado={!elegido} onCambio={setMotor}
              opciones={(elegido?.motores ?? []).map((m) => ({ valor: m.id, texto: m.nombre, detalle: COMBUSTIBLE[m.combustible].toLowerCase() }))} />
            <button className="boton boton--grande frase__ir" disabled={!elegido}>Ver trabajos para este auto</button>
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

      <section className="bloque" aria-labelledby="catalogo-titulo">
        <div className="bloque__cabeza">
          <h2 id="catalogo-titulo" className="bloque__titulo">Catálogo <span className="bloque__cuenta">{vehiculos.length} modelos de {marcas.length} marcas</span></h2>
          <label className="buscador">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
            <input type="search" placeholder="Hilux, Corolla 1.8, diésel…" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar por marca, modelo, motor o combustible" />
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
      <p className="pie">Contenido en revisión por mecánicos del equipo. Confirma torques y capacidades en el manual de servicio de cada modelo. Paso a Paso es una herramienta interna del taller.</p>
    </div>
  );
}

/** Un hueco de la frase: un select nativo con el valor elegido escrito en grande. */
function Hueco({ etiqueta, valor, vacio, opciones, onCambio, deshabilitado = false }: {
  etiqueta: string; valor: string; vacio: string; deshabilitado?: boolean;
  opciones: { valor: string; texto: string; detalle?: string }[]; onCambio: (v: string) => void;
}) {
  const actual = opciones.find((o) => o.valor === valor);
  return (
    <label className={`hueco ${actual ? 'hueco--lleno' : ''} ${deshabilitado ? 'hueco--off' : ''}`}>
      <span className="sr">{etiqueta}</span>
      <span className="hueco__valor" aria-hidden="true">{actual?.texto ?? vacio}</span>
      <select value={valor} disabled={deshabilitado} onChange={(e) => onCambio(e.target.value)}>
        <option value="">{etiqueta === 'Año' ? 'Cualquier año' : `Elige ${etiqueta.toLowerCase()}`}</option>
        {opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}{o.detalle ? ` (${o.detalle})` : ''}</option>)}
      </select>
    </label>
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
