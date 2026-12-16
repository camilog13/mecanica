import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: depósito del limpiaparabrisas en el vano del motor y el parabrisas con sus eyectores.
 * Pasos: 0 ubicar el depósito, 1 preparar mezcla, 2 rellenar, 3 probar eyectores.
 */
export default function EscenaLimpiaparabrisas({ paso }: PropsEscena) {
  const p = poses(paso);
  return (
    <Lienzo titulo="Animación del relleno de líquido limpiaparabrisas">
      {/* Parabrisas */}
      <path d="M60,40 L580,40 L540,150 L100,150 Z" fill="#26323c" stroke={C.carroceriaBorde} strokeWidth={3} />
      {/* Depósito */}
      <rect x={380} y={220} width={150} height={170} rx={16} fill="#e9eef2" fillOpacity={0.18} stroke="#9aa4ad" strokeWidth={3} />
      <motion.rect x={384} width={142} rx={12} fill="#4fb3ff" opacity={0.7} {...p((s) => (s >= 2 ? { y: 250, height: 136 } : { y: 350, height: 36 }), { delay: 0.6, duration: 2 })} />
      <rect x={430} y={190} width={50} height={34} rx={6} fill="#2b6fb0" />
      <text x={455} y={212} textAnchor="middle" fill="#fff" fontSize={14}>⌒</text>
      {/* Otros depósitos para no confundir */}
      <rect x={110} y={250} width={110} height={120} rx={14} fill="#e9eef2" fillOpacity={0.12} stroke="#6d7a85" strokeWidth={2} />
      <text x={165} y={318} textAnchor="middle" fill={C.linea} fontSize={11}>REFRIGERANTE</text>
      <rect x={240} y={270} width={90} height={80} rx={12} fill="#e9eef2" fillOpacity={0.12} stroke="#6d7a85" strokeWidth={2} />
      <text x={285} y={315} textAnchor="middle" fill={C.linea} fontSize={11}>FRENOS</text>
      {/* Bidón y embudo */}
      <motion.g {...p((s) => (s === 1 || s === 2 ? { x: 0, y: 0, opacity: 1, rotate: s === 2 ? -35 : 0 } : { x: 120, y: 0, opacity: 0, rotate: 0 }), { delay: 0.3 })}
        style={{ transformBox: 'fill-box', transformOrigin: 'left bottom' }}>
        <rect x={500} y={60} width={70} height={100} rx={10} fill="#4fb3ff" opacity={0.9} />
        <rect x={510} y={48} width={22} height={14} fill="#2b6fb0" />
      </motion.g>
      {/* Chorro en el parabrisas */}
      {paso === 3 && [200, 440].map((x, i) => (
        <motion.path key={x} d={`M${x},150 Q${x + 10},90 ${x + 30},60`} stroke="#9ad6ff" strokeWidth={4} fill="none" strokeDasharray="4 6"
          initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: [0, 1, 0.2] }} transition={{ delay: 0.4 + i * 0.1, duration: 1, repeat: Infinity }} />
      ))}
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return <><Pulso x={455} y={207} r={30} /><Etiqueta x={455} y={207} tx={40} ty={190} texto="Tapa con el símbolo del parabrisas" /></>;
    case 1:
      return <Etiqueta x={535} y={110} tx={40} ty={190} texto="Mezcla según el envase" color={C.info} />;
    case 2:
      return <Etiqueta x={455} y={250} tx={40} ty={190} texto="Llena hasta el cuello, sin rebalsar" color={C.ok} retraso={1.6} />;
    case 3:
      return <Etiqueta x={320} y={100} tx={40} ty={190} texto="Prueba los eyectores" color={C.ok} />;
    default:
      return null;
  }
}
