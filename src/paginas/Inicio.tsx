import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { COMBUSTIBLE, nombreVehiculo, rangoAnios, useApi } from '../api';
import type { Vehiculo } from '../tipos';

const CLAVE_RECIENTES = 'mecanica:recientes';
export const recordarVehiculo = (id: string) => {
  const prev: string[] = JSON.parse(localStorage.getItem(CLAVE_RECIENTES) ?? '[]');
  localStorage.setItem(CLAVE_RECIENTES, JSON.stringify([id, ...prev.filter((x) => x !== id)].slice(0, 4)));
};

export default function Inicio() {
  const { datos: vehiculos = [], cargando, error } = useApi<Vehiculo[]>('/vehiculos');
  const [marca, setMarca] = useState('');
  const [vid, setVid] = useState('');
  const [anio, setAnio] = useState('');
  const [motor, setMotor] = useState('');
  const [busca, setBusca] = useState('');
  const navegar = useNavigate();

  const marcas = useMemo(() => [...new Set(vehiculos.map((v) => v.marca))].sort(), [vehiculos]);
  const modelos = vehiculos.filter((v) => v.marca === marca);
  const elegido = vehiculos.find((v) => v.id === vid);
  const anios = elegido
    ? Array.from({ length: (elegido.anios[1] ?? new Date().getFullYear()) - elegido.anios[0] + 1 }, (_, i) => elegido.anios[0] + i).reverse()
    : [];
  const recientes: string[] = JSON.parse(localStorage.getItem(CLAVE_RECIENTES) ?? '[]');

  const ir = () => {
    if (!elegido) return;
    recordarVehiculo(elegido.id);
    const q = new URLSearchParams();
    if (anio) q.set('anio', anio);
    if (motor) q.set('motor', motor);
    navegar(`/v/${elegido.id}${q.size ? `?${q}` : ''}`);
  };

  return (
    <div className="inicio">
      <section className="heroe">
        <p className="sobretitulo">Herramienta de taller</p>
        <h1>¿En qué vehículo vas a trabajar hoy?</h1>
        <p className="entradilla">Elige marca, modelo, año y motor. Te mostramos cada trabajo con animaciones paso a paso, herramientas, torques y advertencias para ese auto.</p>

        {error && <p className="alerta">No se pudo cargar el catálogo: {error}</p>}
        <div className="selector" aria-busy={cargando}>
          <Campo n={1} etiqueta="Marca" activo>
            <select value={marca} onChange={(e) => { setMarca(e.target.value); setVid(''); setAnio(''); setMotor(''); }}>
              <option value="">Selecciona marca</option>
              {marcas.map((m) => <option key={m}>{m}</option>)}
            </select>
          </Campo>
          <Campo n={2} etiqueta="Modelo" activo={!!marca}>
            <select value={vid} disabled={!marca} onChange={(e) => { setVid(e.target.value); setAnio(''); setMotor(''); }}>
              <option value="">Selecciona modelo</option>
              {modelos.map((v) => <option key={v.id} value={v.id}>{v.modelo} ({v.generacion}, {rangoAnios(v.anios)})</option>)}
            </select>
          </Campo>
          <Campo n={3} etiqueta="Año" activo={!!elegido}>
            <select value={anio} disabled={!elegido} onChange={(e) => setAnio(e.target.value)}>
              <option value="">Cualquiera</option>
              {anios.map((a) => <option key={a}>{a}</option>)}
            </select>
          </Campo>
          <Campo n={4} etiqueta="Motor" activo={!!elegido}>
            <select value={motor} disabled={!elegido} onChange={(e) => setMotor(e.target.value)}>
              <option value="">{elegido && elegido.motores.length > 1 ? 'Elige motor' : 'Único motor'}</option>
              {elegido?.motores.map((m) => <option key={m.id} value={m.id}>{m.nombre} ({COMBUSTIBLE[m.combustible].toLowerCase()})</option>)}
            </select>
          </Campo>
          <button className="boton boton--grande" disabled={!elegido} onClick={ir}>Ver trabajos para este auto</button>
        </div>
      </section>

      {recientes.length > 0 && vehiculos.length > 0 && (
        <section className="seccion">
          <h2>Vehículos recientes</h2>
          <div className="chips">
            {recientes.map((id) => vehiculos.find((v) => v.id === id)).filter(Boolean).map((v) => (
              <Link key={v!.id} to={`/v/${v!.id}`} className="chip">{nombreVehiculo(v!)} <small>{v!.generacion}</small></Link>
            ))}
          </div>
        </section>
      )}

      <section className="seccion">
        <div className="encabezado-catalogo">
          <h2>Modelos disponibles <small>{vehiculos.length} modelos de {marcas.length} marcas</small></h2>
          <input className="buscador" type="search" placeholder="Busca marca, modelo o motor (ej. Hilux, 1.6, diésel)" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar modelo" />
        </div>
        <div className="rejilla-marcas">
          {marcas.filter((m) => filtrar(vehiculos, busca).some((v) => v.marca === m)).map((m) => (
            <div key={m} className="marca-bloque">
              <h3>{m}</h3>
              <ul>
                {filtrar(vehiculos, busca).filter((v) => v.marca === m).map((v) => (
                  <li key={v.id}><Link to={`/v/${v.id}`} onClick={() => recordarVehiculo(v.id)}>{v.modelo}</Link> <small>{rangoAnios(v.anios)}</small></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const normal = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Filtra por marca, modelo, generación, motor o combustible. Todas las palabras deben aparecer. */
function filtrar(lista: Vehiculo[], texto: string) {
  const palabras = normal(texto).split(/\s+/).filter(Boolean);
  if (!palabras.length) return lista;
  return lista.filter((v) => {
    const pajar = normal([v.marca, v.modelo, v.generacion, ...v.motores.flatMap((m) => [m.nombre, COMBUSTIBLE[m.combustible]])].join(' '));
    return palabras.every((p) => pajar.includes(p));
  });
}

function Campo({ n, etiqueta, activo, children }: { n: number; etiqueta: string; activo: boolean; children: React.ReactNode }) {
  return (
    <label className={`campo ${activo ? 'campo--activo' : ''}`}>
      <span className="campo__n">{n}</span>
      <span className="campo__etiqueta">{etiqueta}</span>
      {children}
    </label>
  );
}
