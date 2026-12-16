import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: rueda vista de costado con la válvula, medidor de presión y etiqueta de la puerta.
 * Pasos: 0 en frío, 1 etiqueta, 2 medir, 3 inflar, 4 todas y repuesto, 5 luz de presión.
 */
const CX = 260;
const CY = 250;

export default function EscenaPresion({ paso }: PropsEscena) {
  const p = poses(paso);
  const valvula = { x: CX + 62, y: CY + 62 };
  return (
    <Lienzo titulo="Animación de la revisión de presión de neumáticos">
      <rect x={0} y={CY + 150} width={640} height={40} fill="#2a2f33" />
      <circle cx={CX} cy={CY} r={150} fill={C.goma} stroke={C.gomaBorde} strokeWidth={5} />
      <circle cx={CX} cy={CY} r={100} fill="url(#metal)" />
      {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={CX + 30 * Math.cos((k * 2 * Math.PI) / 5)} cy={CY + 30 * Math.sin((k * 2 * Math.PI) / 5)} r={7} fill={C.gomaBorde} />)}
      {/* Válvula */}
      <rect x={valvula.x - 5} y={valvula.y - 5} width={10} height={24} rx={3} fill="#1a1a1a" transform={`rotate(-45 ${valvula.x} ${valvula.y})`} />
      {/* Medidor */}
      <motion.g {...p((s) => (s === 2 || s === 3 ? { x: 0, y: 0, opacity: 1 } : { x: 120, y: 80, opacity: 0 }))}>
        <circle cx={valvula.x + 60} cy={valvula.y + 60} r={34} fill="#e6e9ec" stroke={C.gomaBorde} strokeWidth={3} />
        <line x1={valvula.x + 8} y1={valvula.y + 8} x2={valvula.x + 36} y2={valvula.y + 36} stroke="#444" strokeWidth={8} strokeLinecap="round" />
        <motion.line x1={valvula.x + 60} y1={valvula.y + 60} x2={valvula.x + 60} y2={valvula.y + 34} stroke={C.peligro} strokeWidth={3}
          initial={{ rotate: -100 }} animate={{ rotate: paso === 3 ? [-10, 20] : -10 }} transition={{ delay: 0.8, duration: 1.6 }}
          style={{ transformOrigin: `${valvula.x + 60}px ${valvula.y + 60}px` }} />
      </motion.g>
      {/* Manguera de aire */}
      {paso === 3 && Array.from({ length: 4 }, (_, k) => (
        <motion.circle key={k} r={4} fill={C.info} initial={{ cx: valvula.x + 120, cy: valvula.y - 40, opacity: 0 }}
          animate={{ cx: valvula.x, cy: valvula.y, opacity: [0, 1, 0] }} transition={{ delay: 0.4 + k * 0.3, duration: 1, repeat: Infinity }} />
      ))}
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return (
        <Detalle x={440} y={40} w={180} h={120} titulo="Neumático frío">
          <rect x={30} y={10} width={16} height={60} rx={8} fill="#1d2328" stroke={C.info} strokeWidth={2} />
          <motion.rect x={34} y={50} width={8} height={18} rx={4} fill={C.info} initial={{ height: 40, y: 28 }} animate={{ height: 18, y: 50 }} transition={{ delay: 0.6, duration: 1 }} />
          <text x={60} y={36} fill={C.texto} fontSize={11}>Menos de 2 km</text>
          <text x={60} y={52} fill={C.texto} fontSize={11}>o 3 h detenido</text>
        </Detalle>
      );
    case 1:
      return (
        <Detalle x={420} y={40} w={200} h={150} titulo="Marco de la puerta">
          <rect x={14} y={8} width={170} height={90} rx={6} fill="#f3f1e8" />
          <text x={24} y={30} fill="#1b1b1b" fontSize={11} fontWeight={800}>PRESIÓN EN FRÍO</text>
          <text x={24} y={52} fill="#1b1b1b" fontSize={11}>Delantera  ___ psi</text>
          <text x={24} y={70} fill="#1b1b1b" fontSize={11}>Trasera     ___ psi</text>
          <text x={24} y={88} fill="#1b1b1b" fontSize={11}>Repuesto  ___ psi</text>
        </Detalle>
      );
    case 2:
      return <Etiqueta x={CX + 62} y={CY + 62} tx={420} ty={40} texto="Medidor recto y firme sobre la válvula" />;
    case 3:
      return <Etiqueta x={CX + 62} y={CY + 62} tx={420} ty={40} texto="Aire de a poco y vuelve a medir" color={C.info} />;
    case 4:
      return (
        <Detalle x={430} y={40} w={190} h={140} titulo="Revisa las cinco">
          {[[40, 30], [120, 30], [40, 90], [120, 90]].map(([x, y], i) => (
            <motion.g key={i} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 + i * 0.3 }}>
              <rect x={x - 12} y={y - 20} width={24} height={40} rx={6} fill={C.goma} stroke={C.ok} strokeWidth={2} />
            </motion.g>
          ))}
          <motion.circle cx={165} cy={60} r={14} fill={C.goma} stroke={C.ok} strokeWidth={2} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }} />
        </Detalle>
      );
    case 5:
      return (
        <>
          <Detalle x={430} y={40} w={190} h={120} titulo="Tablero">
            <motion.g initial={{ opacity: 1 }} animate={{ opacity: [1, 1, 0.1] }} transition={{ delay: 0.5, duration: 2 }}>
              <path d="M30,20 Q20,50 40,64 L100,64 Q120,50 110,20" stroke="#ffc93d" strokeWidth={4} fill="none" />
              <text x={64} y={52} textAnchor="middle" fill="#ffc93d" fontSize={18} fontWeight={800}>!</text>
            </motion.g>
          </Detalle>
          <Pulso x={525} y={110} r={30} color={C.ok} retraso={2.2} />
        </>
      );
    default:
      return null;
  }
}
