import { COMBUSTIBLE } from '../api';
import type { Ficha, Fuente, Motor } from '../tipos';
import AprieteCulata from './AprieteCulata';

const ETIQUETAS: Record<string, string> = {
  aceite: 'Aceite', refrigerante: 'Refrigerante', bujias: 'Bujías', frenos: 'Frenos',
  litrosConFiltro: 'Capacidad con filtro', viscosidad: 'Viscosidad', norma: 'Norma', litros: 'Capacidad',
  tipo: 'Tipo', liquido: 'Líquido', separacionMm: 'Separación', torqueNm: 'Torque',
  ruedas: 'Ruedas', transmision: 'Caja', direccion: 'Dirección', modelo: 'Modelo', neumaticos: 'Neumáticos', presion: 'Presión',
  pernosRuedaNm: 'Pernos de rueda', capacidad: 'Capacidad', diferencial: 'Diferencial y transferencia',
  delantero: 'Delantero', trasero: 'Trasero', transferencia: 'Transferencia', taponNm: 'Tapón del cárter',
};

/** Datos técnicos del motor elegido, con sus fuentes. */
export default function FichaMotor({ motor, compacta = false, ficha: fichaVehiculo, fuentes: fuentesVehiculo }: { motor: Motor; compacta?: boolean; ficha?: Ficha | null; fuentes?: Fuente[] }) {
  const ficha = Object.entries(fichaVehiculo ?? motor.ficha ?? {});
  const fuentes = fuentesVehiculo && fuentesVehiculo.length ? fuentesVehiculo : motor.fuentes;
  return (
    <div className={`ficha-motor ${compacta ? 'ficha-motor--compacta' : ''}`}>
      <dl className="ficha-motor__base">
        <div><dt>Motor</dt><dd>{motor.nombre}</dd></div>
        <div><dt>Combustible</dt><dd>{COMBUSTIBLE[motor.combustible]}</dd></div>
        {motor.cilindros > 0 && <div><dt>Cilindros</dt><dd>{motor.cilindros}</dd></div>}
        {motor.cilindradaCc && <div><dt>Cilindrada</dt><dd>{motor.cilindradaCc} cc</dd></div>}
        {motor.distribucion && <div><dt>Distribución</dt><dd>{motor.distribucion}</dd></div>}
      </dl>
      {ficha.length > 0 ? (
        <div className="ficha-motor__datos">
          {ficha.map(([grupo, valores]) => (
            <div key={grupo}>
              <p className="ficha-motor__grupo">{ETIQUETAS[grupo] ?? grupo}</p>
              <dl>{Object.entries(valores).map(([k, val]) => <div key={k}><dt>{ETIQUETAS[k] ?? k}</dt><dd>{val}</dd></div>)}</dl>
            </div>
          ))}
        </div>
      ) : (
        <p className="ficha-motor__vacia">Ficha técnica de capacidades en preparación para este motor: por ahora confirma capacidades y especificaciones en el manual.</p>
      )}
      {motor.culata && <AprieteCulata motor={motor} />}
      {fuentes && fuentes.length > 0 && (
        <p className="ficha-motor__fuentes">
          Fuente: {fuentes.map((f, i) => <span key={i}>{f.url ? <a href={f.url} target="_blank" rel="noopener noreferrer">{f.titulo}</a> : f.titulo}</span>)}. Confirma con el manual del año exacto.
        </p>
      )}
    </div>
  );
}
