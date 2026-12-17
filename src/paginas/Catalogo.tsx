import { useState } from 'react';
import { useApi } from '../api';
import TarjetaGuia from '../componentes/TarjetaGuia';
import type { ResumenGuia, Sistema } from '../tipos';
import { useTitulo } from '../titulo';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Catalogo() {
  const { datos: guias = [] } = useApi<ResumenGuia[]>('/guias');
  const { datos: sistemas = [] } = useApi<Sistema[]>('/sistemas');
  useTitulo('Todas las guías de mecánica', 'Catálogo completo de guías de mecánica paso a paso para autos, camionetas y camiones.');
  const [q, setQ] = useState('');
  const [tipo, setTipo] = useState<'auto' | 'camion'>('auto');
  const esDeTipo = (para?: string[]) => (tipo === 'auto' ? (para ?? ['auto']).includes('auto') : (para ?? ['auto']).some((x) => x !== 'auto'));
  const filtradas = guias.filter((g) => esDeTipo(g.para) && norm(`${g.titulo} ${g.pieza}`).includes(norm(q)));
  return (
    <div className="catalogo">
      <header className="catalogo__cabeza">
        <h1 className="titulo-pagina">Todas las guías</h1>
        <p className="catalogo__nota">Versión general de cada trabajo. Para ver los pasos adaptados a un vehículo, elígelo primero en Vehículos.</p>
        <div className="segmentos" role="radiogroup" aria-label="Tipo de vehículo">
          {([['auto', 'Autos y camionetas'], ['camion', 'Camiones']] as const).map(([v, texto]) => (
            <button key={v} type="button" role="radio" aria-checked={tipo === v} className="segmento" onClick={() => setTipo(v)}>
              <span className="segmento__nombre">{texto}</span>
            </button>
          ))}
        </div>
        <label className="buscador">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
          <input type="search" placeholder="Pastillas, batería, termostato…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar guía" />
        </label>
      </header>
      {sistemas.filter((s) => filtradas.some((g) => g.sistema === s.id)).map((s) => (
        <section key={s.id} className="sistema">
          <h2 className="sistema__titulo">{s.nombre}</h2>
          <ul className="filas">{filtradas.filter((g) => g.sistema === s.id).map((g) => <TarjetaGuia key={g.id} g={g} />)}</ul>
        </section>
      ))}
      {filtradas.length === 0 && <p className="vacio">Ninguna guía coincide con “{q}”. Prueba con el nombre de la pieza.</p>}
    </div>
  );
}
