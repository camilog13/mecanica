import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, LlaveDado, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: caja de cambios manual vista de lado con tapón de llenado (arriba) y de vaciado (abajo).
 * Pasos: 0 nivelar, 1 soltar llenado, 2 vaciar, 3 cerrar vaciado, 4 llenar hasta rebalsar, 5 cerrar y probar.
 */
const LLENADO = { x: 430, y: 250 };
const VACIADO = { x: 300, y: 372 };

export default function EscenaCajaManual({ paso }: PropsEscena) {
  const p = poses(paso);
  const nivel = (s: number) => (s >= 2 && s <= 3 ? 372 : s === 4 ? 258 : 258);
  return (
    <Lienzo titulo="Animación del cambio de aceite de caja manual">
      <path d="M120,180 Q150,130 260,140 L520,170 Q560,180 560,230 L540,360 Q530,390 480,392 L180,392 Q130,390 124,340 Z" fill="#59646d" stroke="#3a444c" strokeWidth={3} />
      {/* Aceite interior visto en corte */}
      <clipPath id="corte-caja"><path d="M150,200 L530,220 L515,370 L160,370 Z" /></clipPath>
      <g clipPath="url(#corte-caja)">
        <rect x={150} y={200} width={380} height={170} fill="#2b3238" />
        <motion.rect x={150} width={380} height={200} fill={paso >= 4 ? '#c9a338' : '#6b4f1d'} opacity={0.85} {...p((s) => ({ y: nivel(s) }), { delay: paso === 2 ? 0.8 : 0.4, duration: 2 })} />
        {[230, 330, 430].map((x) => <circle key={x} cx={x} cy={300} r={40} fill="none" stroke="#8a959e" strokeWidth={6} strokeDasharray="8 6" />)}
      </g>
      {/* Tapones */}
      <motion.rect x={LLENADO.x - 12} y={LLENADO.y - 12} width={24} height={24} rx={4} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} {...p((s) => ({ x: s >= 1 && s <= 4 ? 60 : 0 }), { delay: 0.6 })} />
      <motion.rect x={VACIADO.x - 12} y={VACIADO.y - 8} width={24} height={20} rx={4} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} {...p((s) => ({ y: s === 2 ? 50 : 0 }), { delay: 0.4 })} />
      {/* Chorro de aceite */}
      {paso === 2 && <motion.line x1={VACIADO.x} y1={VACIADO.y + 10} x2={VACIADO.x} y2={428} stroke="#6b4f1d" strokeWidth={8} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.8 }} />}
      {paso === 4 && (
        <>
          <path d={`M${LLENADO.x + 4},${LLENADO.y} C${LLENADO.x + 80},${LLENADO.y} ${LLENADO.x + 120},150 600,120`} stroke="#9aa4ad" strokeWidth={8} fill="none" />
          <motion.circle r={5} fill="#c9a338" initial={{ cx: LLENADO.x + 40, cy: LLENADO.y + 8, opacity: 0 }} animate={{ cy: LLENADO.y + 40, opacity: [0, 1, 0] }} transition={{ delay: 2.2, duration: 0.8, repeat: Infinity }} />
        </>
      )}
      <rect x={250} y={428} width={100} height={12} fill="#3a444c" />
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return <Etiqueta x={340} y={392} tx={40} ty={40} texto="Auto nivelado adelante y atrás" />;
    case 1:
      return (
        <>
          <LlaveDado x={LLENADO.x} y={LLENADO.y} largo={110} angulo={-30} />
          <Etiqueta x={LLENADO.x} y={LLENADO.y} tx={420} ty={40} texto="Primero el tapón de llenado" color={C.peligro} />
        </>
      );
    case 2:
      return <Etiqueta x={VACIADO.x} y={VACIADO.y} tx={40} ty={40} texto="Vacía y revisa el imán del tapón" retraso={1} />;
    case 3:
      return <LlaveTorque x={VACIADO.x} y={VACIADO.y} valor="golilla nueva" angulo={170} />;
    case 4:
      return <><Pulso x={LLENADO.x} y={LLENADO.y} r={22} color={C.ok} retraso={2} /><Etiqueta x={LLENADO.x} y={LLENADO.y} tx={40} ty={40} texto="Llena hasta que empiece a rebalsar" color={C.ok} retraso={2} /></>;
    case 5:
      return <LlaveTorque x={LLENADO.x} y={LLENADO.y} valor="torque del manual" angulo={-30} />;
    default:
      return null;
  }
}
