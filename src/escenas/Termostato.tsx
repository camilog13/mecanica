import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: costado del motor con la carcasa del termostato y la manguera superior al radiador.
 * Pasos: 0 bajar nivel, 1 ubicar, 2 manguera y carcasa, 3 sacar termostato, 4 limpiar, 5 montar, 6 rellenar y probar.
 */
const CX = 330;
const CY = 220;

function Termostato({ nuevo = false }: { nuevo?: boolean }) {
  return (
    <g>
      <rect x={-34} y={-4} width={68} height={8} rx={3} fill={nuevo ? C.metalClaro : C.metal} />
      <path d="M-14,4 L-14,40 L14,40 L14,4" fill="none" stroke={nuevo ? '#c9b26b' : '#8f7f4e'} strokeWidth={4} />
      {Array.from({ length: 5 }, (_, k) => <line key={k} x1={-14} x2={14} y1={10 + k * 7} y2={14 + k * 7} stroke={nuevo ? '#c9b26b' : '#8f7f4e'} strokeWidth={3} />)}
      <circle cx={-22} cy={0} r={3} fill={C.gomaBorde} />
    </g>
  );
}

export default function EscenaTermostato({ paso }: PropsEscena) {
  const p = poses(paso);
  return (
    <Lienzo titulo="Animación del cambio de termostato">
      {/* Motor */}
      <rect x={60} y={170} width={250} height={220} rx={16} fill="#3a444c" stroke="#2f383f" strokeWidth={3} />
      <text x={80} y={370} fill="#56626c" fontSize={12} fontWeight={700}>MOTOR</text>
      {/* Radiador */}
      <rect x={540} y={120} width={70} height={270} rx={8} fill="#2b3238" stroke="#3d4952" strokeWidth={3} />
      {Array.from({ length: 12 }, (_, k) => <line key={k} x1={548} x2={602} y1={134 + k * 21} y2={134 + k * 21} stroke="#3d4952" strokeWidth={2} />)}
      {/* Base de la carcasa en el motor */}
      <rect x={CX - 40} y={CY - 20} width={20} height={80} fill="#55626c" />
      {/* Termostato viejo y nuevo (girados para quedar horizontal) */}
      <motion.g {...p((s) => (s <= 2 ? { x: CX - 12, y: CY + 20, opacity: 1, rotate: -90 } : s === 3 ? { x: CX + 60, y: CY + 150, opacity: 1, rotate: -90 } : { x: CX + 60, y: CY + 150, opacity: 0, rotate: -90 }), { delay: paso === 3 ? 0.5 : 0 })}>
        <Termostato />
      </motion.g>
      <motion.g {...p((s) => (s >= 5 ? { x: CX - 12, y: CY + 20, opacity: 1, rotate: -90 } : { x: CX + 60, y: CY - 120, opacity: 0, rotate: -90 }), { delay: 0.3 })}>
        <Termostato nuevo />
      </motion.g>
      {/* Carcasa y manguera */}
      <motion.g {...p((s) => (s >= 2 && s <= 4 ? { x: 110, opacity: 1 } : { x: 0, opacity: 1 }), { delay: paso === 2 ? 0.6 : 0.2 })}>
        <path d={`M${CX + 30},${CY + 20} C${CX + 120},${CY + 20} ${CX + 130},${CY - 60} 540,${CY - 60}`} stroke="#4a535b" strokeWidth={30} fill="none" />
        <path d={`M${CX + 30},${CY + 20} C${CX + 120},${CY + 20} ${CX + 130},${CY - 60} 540,${CY - 60}`} stroke="#141a1f" strokeWidth={24} fill="none" />
        <path d={`M${CX - 8},${CY - 10} L${CX + 34},${CY + 4} L${CX + 34},${CY + 36} L${CX - 8},${CY + 50} Z`} fill="#6b7680" stroke={C.gomaBorde} strokeWidth={2} />
        <circle cx={CX + 2} cy={CY - 2} r={5} fill={C.metalClaro} />
        <circle cx={CX + 2} cy={CY + 42} r={5} fill={C.metalClaro} />
      </motion.g>
      {/* Flujo de refrigerante caliente */}
      {paso === 6 && Array.from({ length: 5 }, (_, k) => (
        <motion.circle key={k} r={5} fill={C.acento} initial={{ cx: CX + 30, cy: CY + 20 }} animate={{ cx: [CX + 30, CX + 120, 540], cy: [CY + 20, CY - 20, CY - 60] }}
          transition={{ delay: 1 + k * 0.35, duration: 1.6, repeat: Infinity }} />
      ))}
      {/* Nivel bajando en el radiador */}
      <motion.rect x={548} width={54} fill={C.ok} opacity={0.35} {...p((s) => (s >= 1 && s <= 5 ? { y: 260, height: 120 } : { y: 140, height: 240 }), { delay: 0.4, duration: 1.6 })} />
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return <Etiqueta x={575} y={380} tx={360} ty={420} texto="Motor frío: baja el nivel bajo la carcasa" />;
    case 1:
      return (
        <>
          <Pulso x={CX + 12} y={CY + 20} r={34} />
          <Etiqueta x={CX + 12} y={CY + 20} tx={40} ty={40} texto="Sigue la manguera hasta el motor" />
        </>
      );
    case 2:
      return <Etiqueta x={CX + 120} y={CY + 20} tx={360} ty={40} texto="Abrazadera, manguera y pernos fuera" retraso={1.4} />;
    case 3:
      return <Etiqueta x={CX + 60} y={CY + 150} tx={360} ty={420} texto="Fíjate en la posición del resorte y la purga" retraso={1.2} />;
    case 4:
      return (
        <>
          <Pulso x={CX - 20} y={CY + 20} r={30} color={C.info} />
          <Etiqueta x={CX - 20} y={CY + 20} tx={40} ty={40} texto="Limpia sin rayar el aluminio" color={C.info} />
        </>
      );
    case 5:
      return <LlaveTorque x={CX + 2} y={CY - 2} valor="8 a 12 N·m" angulo={-40} retraso={1.2} />;
    case 6:
      return <Etiqueta x={CX + 120} y={CY - 20} tx={40} ty={40} texto="Caliente: la manguera superior debe calentarse" color={C.ok} retraso={0.6} />;
    default:
      return null;
  }
}
