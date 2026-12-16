import { Link } from 'react-router';
import SelloEstado from './SelloEstado';
import { DIFICULTAD, conMotor, tiempo } from '../api';
import type { ResumenGuia } from '../tipos';

export default function TarjetaGuia({ g, vid, motor }: { g: ResumenGuia; vid?: string; motor?: string | null }) {
  if (g.noAplica) {
    return (
      <div className="tarjeta tarjeta--noaplica" title={g.noAplica}>
        <span className="tarjeta__pieza">{g.pieza}</span>
        <strong className="tarjeta__titulo">{g.titulo}</strong>
        <span className="tarjeta__meta">No aplica: {g.noAplica}</span>
        {g.alternativa && vid && <Link className="tarjeta__alternativa" to={conMotor(`/v/${vid}/guia/${g.alternativa.id}`, motor)}>Ver la guía para este vehículo →</Link>}
      </div>
    );
  }
  return (
    <Link to={vid ? conMotor(`/v/${vid}/guia/${g.id}`, motor) : `/guia/${g.id}`} className="tarjeta">
      <span className="tarjeta__pieza">{g.pieza}</span>
      <strong className="tarjeta__titulo">{g.titulo}</strong>
      <span className="tarjeta__meta">
        <span className={`dif dif--${g.dificultad}`}><i /><i /><i /> {DIFICULTAD[g.dificultad]}</span>
        <span>⏱ {tiempo(g.tiempoMin)}</span>
        <span>{g.nPasos} pasos</span>
      </span>
      <span className="tarjeta__etiquetas">
        <SelloEstado estado={g.estado} />
        {g.adaptada && <span className="sello">Adaptada a este vehículo</span>}
      </span>
    </Link>
  );
}
