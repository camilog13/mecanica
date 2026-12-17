import type { Etapa, Motor } from '../tipos';
import { conLbPie, useAjustes } from '../ajustes';

/** Arco que dibuja cuántos grados se gira el perno en una etapa angular. */
function Arco({ grados }: { grados: string }) {
  const g = Math.min(360, parseFloat(grados.replace(',', '.')) || 90);
  const r = 15, a = ((g - 90) * Math.PI) / 180;
  const x = 20 + r * Math.cos(a), y = 20 + r * Math.sin(a);
  return (
    <svg className="apriete__arco" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r={r} fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d={`M20 5 A${r} ${r} 0 ${g > 180 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <circle cx="20" cy="20" r="3" fill="currentColor" />
    </svg>
  );
}

function TextoEtapa({ e }: { e: Etapa }) {
  const { torque } = useAjustes();
  if (e.tipo === 'torque') return <><strong>{torque === 'ambos' ? conLbPie(`${e.nm} N·m`) : `${e.nm} N·m`}</strong><span>con llave de torque</span></>;
  if (e.tipo === 'angulo') return <><strong>+{e.grados}°</strong><span>con goniómetro, giro continuo</span></>;
  return <><strong>Soltar a 0</strong><span>todos, en orden inverso</span></>;
}

/**
 * Procedimiento de apriete de culata del motor elegido: etapas de torque y ángulo.
 * Con solo="pernos" muestra únicamente la regla de reutilización de pernos.
 */
export default function AprieteCulata({ motor, solo }: { motor: Motor | null; solo?: 'culata' | 'pernos' }) {
  if (!motor) {
    return <p className="nota nota--alerta"><b>Elige el motor</b> El apriete de culata cambia de un motor a otro: elige el motor arriba para ver sus etapas.</p>;
  }
  const c = motor.culata;
  if (!c) {
    return (
      <p className="nota nota--alerta">
        <b>Sin dato verificado</b> Todavía no tenemos con fuente el apriete de culata del {motor.nombre}. Casi todos los motores modernos se aprietan por etapas de torque y ángulo: no armes sin el procedimiento del manual de servicio de este motor.
      </p>
    );
  }
  const fuente = <p className="apriete__fuente">Fuente: {c.fuente.url ? <a href={c.fuente.url} target="_blank" rel="noopener noreferrer">{c.fuente.titulo}</a> : c.fuente.titulo}. Confirma con el manual del año exacto.</p>;
  if (solo === 'pernos') {
    return <div className="apriete"><p className="apriete__titulo">Pernos de culata del {motor.nombre}</p><p className="apriete__texto">{c.pernos}</p>{fuente}</div>;
  }
  return (
    <div className="apriete">
      <p className="apriete__titulo">Apriete de culata del {motor.nombre}</p>
      <ol className="apriete__etapas">
        {c.etapas.map((e, i) => (
          <li key={i} className={`apriete__etapa apriete__etapa--${e.tipo}`}>
            <span className="apriete__n">Etapa {i + 1}</span>
            {e.tipo === 'angulo' && <Arco grados={e.grados} />}
            <TextoEtapa e={e} />
          </li>
        ))}
      </ol>
      <p className="apriete__texto">{c.orden}</p>
      <p className="apriete__texto"><b>Pernos:</b> {c.pernos}</p>
      {fuente}
    </div>
  );
}
