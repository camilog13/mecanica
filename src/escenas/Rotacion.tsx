import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, Lienzo, LlaveTorque, Pulso, type PropsEscena } from './comun';

/*
 * Escena: vehículo visto desde arriba (frente hacia arriba) con sus cuatro ruedas.
 * Pasos: 0 revisar neumáticos, 1 marcar, 2 soltar pernos, 3 levantar, 4 patrón tracción delantera,
 * 5 apretar en estrella, 6 torque y presión, 7 patrón tracción trasera, 4x4 o integral.
 */
const POS = { DI: { x: 210, y: 120 }, DD: { x: 430, y: 120 }, TI: { x: 210, y: 320 }, TD: { x: 430, y: 320 } };
type Clave = keyof typeof POS;
const DELANTERA: Record<Clave, Clave> = { DI: 'TI', DD: 'TD', TI: 'DD', TD: 'DI' };
const TRASERA: Record<Clave, Clave> = { DI: 'TD', DD: 'TI', TI: 'DI', TD: 'DD' };

function Rueda({ clave, etiqueta }: { clave: Clave; etiqueta: boolean }) {
  return (
    <g>
      <rect x={-22} y={-42} width={44} height={84} rx={10} fill={C.goma} stroke={C.gomaBorde} strokeWidth={3} />
      {Array.from({ length: 6 }, (_, k) => <line key={k} x1={-18} x2={18} y1={-32 + k * 13} y2={-26 + k * 13} stroke="#3b4248" strokeWidth={3} />)}
      {etiqueta && <text y={5} textAnchor="middle" fill="#fff" fontSize={14} fontWeight={800}>{clave}</text>}
    </g>
  );
}

export default function EscenaRotacion({ paso }: PropsEscena) {
  const patron = paso === 4 ? DELANTERA : paso === 7 ? TRASERA : null;
  const etiquetas = paso >= 1;
  return (
    <Lienzo titulo="Animación de la rotación de neumáticos">
      {/* Carrocería vista desde arriba */}
      <motion.g initial={{ scale: 1 }} animate={{ scale: paso >= 3 && paso <= 5 || paso === 7 ? 1.02 : 1 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <rect x={232} y={60} width={176} height={320} rx={50} fill={C.carroceria} stroke={C.carroceriaBorde} strokeWidth={3} />
        <rect x={252} y={150} width={136} height={70} rx={14} fill="#26323c" />
        <rect x={252} y={260} width={136} height={50} rx={12} fill="#26323c" />
        <text x={320} y={52} textAnchor="middle" fill={C.linea} fontSize={12} fontWeight={700}>FRENTE</text>
      </motion.g>
      {(Object.keys(POS) as Clave[]).map((k, i) => {
        const o = POS[k];
        const d = patron ? POS[patron[k]] : o;
        return (
          <motion.g key={k} initial={{ x: o.x, y: o.y }}
            animate={patron ? { x: [o.x, o.x + (o.x < 320 ? -90 : 90), d.x + (d.x < 320 ? -90 : 90), d.x], y: [o.y, o.y, d.y, d.y] } : { x: o.x, y: o.y }}
            transition={patron ? { delay: 0.5 + i * 0.15, duration: 3, times: [0, 0.25, 0.75, 1], repeat: Infinity, repeatDelay: 1.2 } : { duration: 0 }}>
            <Rueda clave={k} etiqueta={etiquetas} />
          </motion.g>
        );
      })}
      {paso === 3 && [[150, 100], [490, 100], [150, 340], [490, 340]].map(([x, y]) => (
        <motion.path key={`${x}${y}`} d={`M${x - 14},${y + 14} L${x},${y - 10} L${x + 14},${y + 14} Z`} fill={C.acento} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} />
      ))}
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return (
        <Detalle x={440} y={190} w={190} h={120} titulo="Costado del neumático">
          <motion.path d="M20,40 L120,40 L110,30 M120,40 L110,50" stroke={C.acento} strokeWidth={4} fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.8 }} />
          <text x={20} y={70} fill={C.texto} fontSize={12} fontWeight={700}>ROTATION →</text>
          <text x={20} y={86} fill={C.linea} fontSize={10}>Direccional: solo mismo lado</text>
        </Detalle>
      );
    case 1:
      return <Etiqueta x={210} y={120} tx={40} ty={40} texto="Marca la posición de cada rueda" />;
    case 2:
      return <Etiqueta x={430} y={120} tx={420} ty={40} texto="Media vuelta, en el suelo" />;
    case 3:
      return <Etiqueta x={150} y={340} tx={40} ty={420} texto="Caballetes en los puntos de levante" />;
    case 4:
      return <Etiqueta x={320} y={220} tx={40} ty={40} texto="Tracción delantera: traseras cruzan adelante" retraso={0.2} />;
    case 7:
      return <Etiqueta x={320} y={220} tx={40} ty={40} texto="Tracción trasera o 4x4: delanteras cruzan atrás" retraso={0.2} />;
    case 5:
      return <>{Object.values(POS).map((o, i) => <Pulso key={i} x={o.x} y={o.y} r={30} color={C.ok} retraso={i * 0.3} />)}</>;
    case 6:
      return <LlaveTorque x={430} y={320} valor="torque del manual" angulo={-20} />;
    default:
      return null;
  }
}
