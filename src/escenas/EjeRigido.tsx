import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, LlaveDado, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: eje rígido delantero visto de frente, con espiral y amortiguador separados.
 * Pasos: 0 sostener el eje, 1 fijación superior, 2 perno inferior, 3 sacar, 4 montar nuevo, 5 torque con peso, 6 otro lado.
 */
const ARRIBA = { x: 470, y: 120 };
const ABAJO = { x: 490, y: 320 };

function Amortiguador({ nuevo = false, corto = 0 }: { nuevo?: boolean; corto?: number }) {
  const L = Math.hypot(ABAJO.x - ARRIBA.x, ABAJO.y - ARRIBA.y) - corto;
  return (
    <g>
      <rect x={-5} y={0} width={10} height={L * 0.45} fill={C.metalClaro} />
      <rect x={-14} y={L * 0.4} width={28} height={L * 0.6} rx={6} fill={nuevo ? '#d9e2e8' : '#6b7680'} stroke={C.gomaBorde} strokeWidth={2} />
      <circle cx={0} cy={0} r={10} fill="#22272b" />
      <circle cx={0} cy={L} r={12} fill="#22272b" stroke={C.gomaBorde} strokeWidth={2} />
    </g>
  );
}

export default function EscenaEjeRigido({ paso }: PropsEscena) {
  const p = poses(paso);
  const ang = (Math.atan2(ARRIBA.x - ABAJO.x, ABAJO.y - ARRIBA.y) * 180) / Math.PI;
  const resorte = Array.from({ length: 13 }, (_, k) => `${k === 0 ? 'M' : 'L'}${330 + (k % 2 === 0 ? -34 : 34)},${130 + k * 15}`).join(' ');
  return (
    <Lienzo titulo="Animación del cambio de amortiguador con eje rígido">
      <rect x={60} y={90} width={520} height={30} rx={8} fill="#39444d" stroke="#2b3238" strokeWidth={3} />
      <text x={80} y={110} fill="#6d7a85" fontSize={11} fontWeight={700}>CHASIS</text>
      {/* Eje rígido */}
      <rect x={60} y={310} width={520} height={34} rx={14} fill="#55626c" stroke={C.gomaBorde} strokeWidth={2} />
      <circle cx={320} cy={327} r={40} fill="#4b5660" stroke={C.gomaBorde} strokeWidth={2} />
      <path d={resorte} stroke="#5aa0d8" strokeWidth={8} fill="none" strokeLinecap="round" />
      <rect x={ABAJO.x - 14} y={ABAJO.y - 10} width={28} height={22} rx={4} fill="#3e4850" />
      {/* Caballete y gata */}
      <path d="M110,120 L90,400 M110,120 L130,400 M84,400 L136,400" stroke={C.acento} strokeWidth={6} fill="none" />
      <motion.g {...p((s) => ({ opacity: s <= 4 ? 1 : 0 }))}>
        <rect x={300} y={346} width={40} height={50} fill={C.metalOsc} />
        <rect x={286} y={396} width={68} height={12} rx={3} fill={C.acento} />
      </motion.g>
      {/* Amortiguador viejo */}
      <motion.g {...p((s) => (s <= 2 ? { x: 0, y: 0, opacity: 1 } : { x: 120, y: 40, opacity: s === 3 ? 1 : 0 }), { delay: paso === 3 ? 0.8 : 0, duration: 1.2 })}>
        <g transform={`translate(${ARRIBA.x} ${ARRIBA.y}) rotate(${ang})`}><Amortiguador /></g>
      </motion.g>
      {/* Amortiguador nuevo */}
      <motion.g {...p((s) => (s >= 4 ? { x: 0, y: 0, opacity: 1 } : { x: 120, y: -40, opacity: 0 }), { delay: 0.3, duration: 1.2 })}>
        <g transform={`translate(${ARRIBA.x} ${ARRIBA.y}) rotate(${ang})`}><Amortiguador nuevo /></g>
      </motion.g>
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return (
        <>
          <Pulso x={320} y={380} r={22} />
          <Etiqueta x={320} y={380} tx={360} ty={420} texto="La gata sostiene el eje" />
          <Etiqueta x={110} y={200} tx={160} ty={40} texto="Caballetes en el chasis" retraso={0.9} />
        </>
      );
    case 1:
      return (
        <>
          <LlaveDado x={ARRIBA.x} y={ARRIBA.y} largo={100} angulo={-30} />
          <Etiqueta x={ARRIBA.x} y={ARRIBA.y} tx={360} ty={40} texto="Sujeta el vástago y suelta la tuerca" />
        </>
      );
    case 2:
      return (
        <>
          <LlaveDado x={ABAJO.x} y={ABAJO.y} largo={100} angulo={20} sentido="horario" />
          <Etiqueta x={ABAJO.x} y={ABAJO.y} tx={360} ty={420} texto="Saca el perno inferior" />
        </>
      );
    case 3:
      return <Etiqueta x={600} y={240} tx={360} ty={40} texto="Comprímelo y sácalo" retraso={1.6} />;
    case 4:
      return <Etiqueta x={ARRIBA.x} y={ARRIBA.y} tx={360} ty={40} texto="Bujes y golillas en el mismo orden" color={C.ok} retraso={1.4} />;
    case 5:
      return (
        <>
          <LlaveTorque x={ABAJO.x} y={ABAJO.y} valor="con peso" angulo={-160} />
          <Etiqueta x={ABAJO.x} y={ABAJO.y} tx={360} ty={420} texto="Torque final con el peso en el suelo" retraso={1} />
        </>
      );
    case 6:
      return <Etiqueta x={170} y={240} tx={40} ty={40} texto="Repite al otro lado" color={C.ok} />;
    default:
      return null;
  }
}
