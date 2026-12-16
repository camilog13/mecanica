import { Link } from 'react-router';
import SelloEstado from './SelloEstado';
import { DIFICULTAD, tiempo } from '../api';
import type { ResumenGuia } from '../tipos';

export default function TarjetaGuia({ g, vid }: { g: ResumenGuia; vid?: string }) {
  const tieneNota = vid && g.vehiculosConNotas.includes(vid);
  return (
    <Link to={vid ? `/v/${vid}/guia/${g.id}` : `/guia/${g.id}`} className="tarjeta">
      <span className="tarjeta__pieza">{g.pieza}</span>
      <strong className="tarjeta__titulo">{g.titulo}</strong>
      <span className="tarjeta__meta">
        <span className={`dif dif--${g.dificultad}`}><i /><i /><i /> {DIFICULTAD[g.dificultad]}</span>
        <span>⏱ {tiempo(g.tiempoMin)}</span>
        <span>{g.nPasos} pasos</span>
      </span>
      <span className="tarjeta__etiquetas">
        <SelloEstado estado={g.estado} />
        {tieneNota && <span className="sello">Nota para tu modelo</span>}
      </span>
    </Link>
  );
}
