import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, Lienzo, LlaveDado, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: suspensión delantera de doble horquilla vista de frente (lado derecho del vehículo).
 * Pasos: 0 rueda, 1 bieleta y soportes, 2 perno inferior, 3 tuercas superiores, 4 bajar bandeja y sacar,
 * 5 conjunto nuevo, 6 montar arriba y abajo, 7 rótula y bieleta, 8 rueda y torque, 9 alineación.
 */
const ARRIBA = { x: 300, y: 110 };
const ANG = -7.8;
const LARGO = 222;

function Conjunto({ nuevo = false }: { nuevo?: boolean }) {
  const vueltas = 6;
  const d = Array.from({ length: vueltas * 2 + 1 }, (_, k) => `${k === 0 ? 'M' : 'L'}${k % 2 === 0 ? -30 : 30},${30 + (k * 120) / (vueltas * 2)}`).join(' ');
  return (
    <g>
      <rect x={-40} y={0} width={80} height={14} rx={5} fill={C.metalOsc} stroke={C.gomaBorde} strokeWidth={2} />
      <rect x={-5} y={-14} width={10} height={16} fill={C.metalClaro} />
      <rect x={-16} y={40} width={32} height={150} rx={6} fill={nuevo ? '#d9e2e8' : '#6b7680'} stroke={C.gomaBorde} strokeWidth={2} />
      <path d={d} stroke="#5aa0d8" strokeWidth={7} fill="none" strokeLinecap="round" />
      <rect x={-36} y={150} width={72} height={10} rx={4} fill={C.metalOsc} />
      <circle cx={0} cy={LARGO - 12} r={14} fill="#56616a" stroke={C.gomaBorde} strokeWidth={2} />
      <circle cx={0} cy={LARGO - 12} r={5} fill={C.metalClaro} />
    </g>
  );
}

export default function EscenaHorquilla({ paso }: PropsEscena) {
  const p = poses(paso);
  const viejo = (s: number) => s <= 3;
  const nuevo = (s: number) => s >= 6;
  const bajada = (s: number) => s === 4 || s === 5 || s === 6;
  const bieleta = (s: number) => s === 0 || s >= 7;

  return (
    <Lienzo titulo="Animación del cambio de amortiguador en suspensión de doble horquilla">
      {/* Torre y chasis */}
      <path d="M210,70 L400,70 L400,96 L210,96 Z" fill={C.carroceria} stroke={C.carroceriaBorde} strokeWidth={3} />
      <rect x={110} y={150} width={60} height={250} rx={8} fill="#39444d" stroke="#2b3238" strokeWidth={3} />
      <text x={140} y={420} textAnchor="middle" fill="#4a5761" fontSize={11} fontWeight={700}>CHASIS</text>
      {[-26, 0, 26].map((dx) => <circle key={dx} cx={ARRIBA.x + dx} cy={88} r={5} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={1.5} />)}

      {/* Bandeja superior */}
      <path d="M170,190 L420,186" stroke="#7d8891" strokeWidth={16} strokeLinecap="round" />
      <circle cx={170} cy={190} r={10} fill={C.metalOsc} />
      {/* Mangueta */}
      <rect x={410} y={176} width={44} height={180} rx={12} fill="#4b5660" stroke={C.gomaBorde} strokeWidth={2} />
      <circle cx={432} cy={268} r={22} fill="#2f383f" stroke={C.gomaBorde} strokeWidth={2} />

      {/* Conjuntos viejo y nuevo (detrás de la bandeja inferior) */}
      <motion.g {...p((s) => (viejo(s) ? { x: 0, y: 0, opacity: 1 } : s === 4 ? { x: -40, y: 70, opacity: 1 } : { x: -40, y: 70, opacity: s === 5 ? 1 : 0 }), { delay: paso === 4 ? 1.4 : 0, duration: 1.4 })}>
        <g transform={`translate(${ARRIBA.x} ${ARRIBA.y}) rotate(${ANG})`}><Conjunto /></g>
      </motion.g>
      <motion.g {...p((s) => (nuevo(s) ? { x: 0, y: 0, opacity: 1 } : s === 5 ? { x: 230, y: 30, opacity: 1 } : { x: 230, y: 30, opacity: 0 }), { delay: paso === 6 ? 0.2 : 0.4, duration: 1.4 })}>
        <g transform={`translate(${ARRIBA.x} ${ARRIBA.y}) rotate(${ANG})`}><Conjunto nuevo /></g>
      </motion.g>

      {/* Bandeja inferior: gira hacia abajo sobre su pivote en el chasis */}
      <g transform="translate(160 330)">
        <motion.g {...p((s) => ({ rotate: bajada(s) ? 9 : 0 }), { delay: paso === 4 ? 0.3 : paso === 7 ? 0.2 : 0, duration: 1.1 })}>
          <path d="M0,0 L290,8" stroke="#8a959e" strokeWidth={20} strokeLinecap="round" />
          <circle r={12} fill={C.metalOsc} />
          <circle cx={282} cy={8} r={10} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />
        </motion.g>
      </g>

      {/* Bieleta y barra estabilizadora */}
      <motion.line x1={300} y1={336} x2={300} y2={396} stroke={C.metalClaro} strokeWidth={7} strokeLinecap="round" {...p((s) => ({ opacity: bieleta(s) ? 1 : 0.2 }), { delay: 0.4 })} />
      <path d="M120,400 L330,400" stroke="#55626c" strokeWidth={12} strokeLinecap="round" />

      {/* Rueda */}
      <motion.g {...p((s) => (s === 0 ? { x: 220, opacity: 0 } : s >= 8 ? { x: 0, opacity: 1 } : { x: 220, opacity: 0 }), { delay: 0.2 })}>
        <rect x={470} y={170} width={76} height={200} rx={20} fill={C.goma} stroke={C.gomaBorde} strokeWidth={4} />
        <rect x={452} y={214} width={22} height={110} rx={4} fill="url(#metal)" />
      </motion.g>
      {paso === 0 && (
        <motion.g initial={{ x: 0, opacity: 1 }} animate={{ x: 220, opacity: 0 }} transition={{ delay: 0.8, duration: 1.2 }}>
          <rect x={470} y={170} width={76} height={200} rx={20} fill={C.goma} stroke={C.gomaBorde} strokeWidth={4} />
          <rect x={452} y={214} width={22} height={110} rx={4} fill="url(#metal)" />
        </motion.g>
      )}
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  const bajo = { x: 330, y: 320 };
  switch (paso) {
    case 0:
      return <Etiqueta x={140} y={300} tx={40} ty={40} texto="Caballetes en el chasis, suspensión colgando" />;
    case 1:
      return (
        <>
          <Pulso x={300} y={366} r={16} />
          <Etiqueta x={300} y={366} tx={40} ty={40} texto="Suelta la bieleta de la estabilizadora" />
        </>
      );
    case 2:
      return (
        <>
          <LlaveDado x={bajo.x} y={bajo.y} largo={110} angulo={160} sentido="horario" />
          <Etiqueta x={bajo.x} y={bajo.y} tx={420} ty={40} texto="Saca la tuerca, deja el perno" />
        </>
      );
    case 3:
      return (
        <Detalle x={420} y={20} w={200} h={120} titulo="Desde el capó">
          {[-40, 0, 40].map((dx, i) => (
            <motion.circle key={dx} cx={100 + dx} cy={40} r={11} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2}
              initial={{ opacity: 1 }} animate={{ opacity: i === 1 ? 1 : 0.25 }} transition={{ delay: 0.6 + i * 0.3 }} />
          ))}
          <text x={14} y={82} fill={C.texto} fontSize={11}>Deja dos tuercas flojas puestas</text>
        </Detalle>
      );
    case 4:
      return (
        <>
          <Pulso x={442} y={338} r={16} color={C.peligro} />
          <Etiqueta x={442} y={338} tx={420} ty={420} texto="Suelta la rótula y baja la bandeja" color={C.peligro} />
          <Etiqueta x={270} y={260} tx={40} ty={40} texto="El conjunto sale entre las bandejas" retraso={1.8} />
        </>
      );
    case 5:
      return (
        <>
          <Etiqueta x={260} y={220} tx={40} ty={40} texto="Compresor profesional" color={C.peligro} />
          <Etiqueta x={530} y={220} tx={420} ty={40} texto="O conjunto ya armado" color={C.ok} retraso={1} />
        </>
      );
    case 6:
      return <Etiqueta x={ARRIBA.x} y={92} tx={420} ty={40} texto="Primero arriba, después el perno de abajo" retraso={1.4} />;
    case 7:
      return (
        <>
          <Pulso x={442} y={338} r={16} color={C.ok} retraso={0.6} />
          <Etiqueta x={442} y={338} tx={420} ty={420} texto="Chaveta nueva en la rótula" color={C.ok} retraso={0.9} />
          <Etiqueta x={300} y={366} tx={40} ty={420} texto="Reconecta la bieleta" retraso={1.3} />
        </>
      );
    case 8:
      return <LlaveTorque x={bajo.x} y={bajo.y} valor="con el peso en el suelo" angulo={-160} />;
    case 9:
      return (
        <Detalle x={420} y={20} w={200} h={110} titulo="Alineación">
          <text x={14} y={30} fill={C.texto} fontSize={12}>Si soltaste levas o</text>
          <text x={14} y={48} fill={C.texto} fontSize={12}>rótulas: lleva a alinear</text>
        </Detalle>
      );
    default:
      return null;
  }
}
