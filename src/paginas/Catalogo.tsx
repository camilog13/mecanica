import { useState } from 'react';
import { useApi } from '../api';
import TarjetaGuia from '../componentes/TarjetaGuia';
import type { ResumenGuia, Sistema } from '../tipos';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Catalogo() {
  const { datos: guias = [] } = useApi<ResumenGuia[]>('/guias');
  const { datos: sistemas = [] } = useApi<Sistema[]>('/sistemas');
  const [q, setQ] = useState('');
  const filtradas = guias.filter((g) => norm(`${g.titulo} ${g.pieza}`).includes(norm(q)));
  return (
    <div>
      <h1>Todas las guías</h1>
      <input className="buscar" type="search" placeholder="Buscar pieza o trabajo, ej: pastillas, batería" value={q} onChange={(e) => setQ(e.target.value)} />
      {sistemas.filter((s) => filtradas.some((g) => g.sistema === s.id)).map((s) => (
        <section key={s.id} className="sistema">
          <h2><span aria-hidden="true">{s.icono}</span> {s.nombre}</h2>
          <div className="rejilla">{filtradas.filter((g) => g.sistema === s.id).map((g) => <TarjetaGuia key={g.id} g={g} />)}</div>
        </section>
      ))}
      {filtradas.length === 0 && <p className="vacio">No hay guías que coincidan con “{q}”.</p>}
    </div>
  );
}
