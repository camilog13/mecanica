import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, LlaveDado, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: amortiguador McPherson con la bieleta que baja hasta la barra estabilizadora.
 * Pasos: 0 rueda fuera, 1 penetrante, 2 tuerca de arriba sujetando el pasador, 3 tuerca de abajo y sacar, 4 montar nueva, 5 rueda y prueba.
 */
const A = { x: 360, y: 210 };
const B = { x: 360, y: 350 };

function Bieleta({ nueva = false }: { nueva?: boolean }) {
  return (
    <g>
      <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={nueva ? C.metalClaro : C.metal} strokeWidth={10} strokeLinecap="round" />
      {[A, B].map((q, i) => (
        <g key={i}>
          <circle cx={q.x} cy={q.y} r={14} fill={nueva ? '#2a3035' : '#4a3a2a'} stroke={C.gomaBorde} strokeWidth={2} />
          <circle cx={q.x} cy={q.y} r={6} fill={C.metalClaro} />
        </g>
      ))}
    </g>
  );
}

export default function EscenaBieletas({ paso }: PropsEscena) {
  const p = poses(paso);
  return (
    <Lienzo titulo="Animación del cambio de bieleta">
      {/* Torre McPherson */}
      <rect x={230} y={40} width={44} height={300} rx={8} fill="#6b7680" stroke={C.gomaBorde} strokeWidth={2} />
      {Array.from({ length: 7 }, (_, k) => <path key={k} d={`M210,${70 + k * 22} L294,${80 + k * 22}`} stroke="#5aa0d8" strokeWidth={7} strokeLinecap="round" />)}
      <rect x={274} y={200} width={86} height={18} rx={6} fill="#56616a" />
      <rect x={210} y={330} width={84} height={80} rx={10} fill="#4b5660" stroke={C.gomaBorde} strokeWidth={2} />
      {/* Barra estabilizadora */}
      <path d="M60,360 L340,360 Q370,360 380,350" stroke="#55626c" strokeWidth={16} fill="none" strokeLinecap="round" />
      <motion.g {...p((s) => (s <= 2 ? { x: 0, y: 0, opacity: 1 } : s === 3 ? { x: 150, y: 20, opacity: 1 } : { x: 150, y: 20, opacity: 0 }), { delay: paso === 3 ? 1.2 : 0 })}><Bieleta /></motion.g>
      <motion.g {...p((s) => (s >= 4 ? { x: 0, y: 0, opacity: 1 } : { x: 150, y: -40, opacity: 0 }), { delay: 0.3 })}><Bieleta nueva /></motion.g>
      <motion.g {...p((s) => (s === 0 || s === 5 ? { x: 0, opacity: 1 } : { x: 220, opacity: 0 }), { delay: paso === 0 ? 0.6 : 0.2 })}>
        <rect x={430} y={140} width={80} height={260} rx={20} fill={C.goma} stroke={C.gomaBorde} strokeWidth={4} />
      </motion.g>
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return <Etiqueta x={470} y={270} tx={420} ty={40} texto="Rueda fuera, auto en caballetes" />;
    case 1:
      return <><Pulso x={A.x} y={A.y} r={20} color={C.info} /><Pulso x={B.x} y={B.y} r={20} color={C.info} retraso={0.4} /><Etiqueta x={A.x} y={A.y} tx={420} ty={60} texto="Penetrante en ambas tuercas" color={C.info} /></>;
    case 2:
      return (
        <>
          <LlaveDado x={A.x} y={A.y} largo={110} angulo={-10} />
          <Etiqueta x={A.x} y={A.y} tx={420} ty={40} texto="Allen o Torx sujeta el pasador" retraso={1} />
        </>
      );
    case 3:
      return <><LlaveDado x={B.x} y={B.y} largo={110} angulo={10} /><Etiqueta x={B.x} y={B.y} tx={420} ty={420} texto="Suelta abajo y saca la bieleta" retraso={1} /></>;
    case 4:
      return <LlaveTorque x={A.x} y={A.y} valor="40 a 60 N·m" angulo={-10} retraso={1.2} />;
    case 5:
      return <Etiqueta x={470} y={270} tx={40} ty={40} texto="Prueba en baches lentos: sin golpeteo" color={C.ok} retraso={1} />;
    default:
      return null;
  }
}
