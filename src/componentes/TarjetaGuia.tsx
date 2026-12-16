import { Link } from 'react-router';
import SelloEstado from './SelloEstado';
import { DIFICULTAD, conMotor, tiempo } from '../api';
import type { ResumenGuia } from '../tipos';

/** Fila de la lista de trabajos: pieza, dificultad, tiempo y pasos. */
export default function TarjetaGuia({ g, vid, motor, caja }: { g: ResumenGuia; vid?: string; motor?: string | null; caja?: string | null }) {
  if (g.noAplica) {
    return (
      <li className="fila fila--noaplica">
        <div className="fila__principal">
          <span className="fila__pieza">{g.pieza}</span>
          <span className="fila__motivo">{g.noAplica}</span>
          {g.alternativa && vid && <Link className="fila__alt" to={conMotor(`/v/${vid}/guia/${g.alternativa.id}`, motor, caja)}>Abrir la guía que corresponde</Link>}
        </div>
      </li>
    );
  }
  return (
    <li className="fila">
      <Link to={vid ? conMotor(`/v/${vid}/guia/${g.id}`, motor, caja) : `/guia/${g.id}`} className="fila__enlace">
        <div className="fila__principal">
          <span className="fila__pieza">{g.pieza}</span>
          <span className="fila__titulo">{g.titulo}</span>
          <span className="fila__sellos">
            {g.adaptada && <span className="sello sello--adaptada">Adaptada a este vehículo</span>}
            <SelloEstado estado={g.estado} />
          </span>
        </div>
        <dl className="fila__datos">
          <div><dt>Dificultad</dt><dd><span className={`dif dif--${g.dificultad}`} aria-hidden="true"><i /><i /><i /></span>{DIFICULTAD[g.dificultad]}</dd></div>
          <div><dt>Tiempo</dt><dd>{tiempo(g.tiempoMin)}</dd></div>
          <div><dt>Pasos</dt><dd>{g.nPasos}</dd></div>
        </dl>
        <svg className="fila__flecha" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Link>
    </li>
  );
}
