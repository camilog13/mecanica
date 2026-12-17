import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, Pulso, type PropsEscena } from './comun';

/*
 * Escena: camión tractor visto de lado con sus puntos de engrase.
 * Pasos: 0 limpiar graseras, 1 cardán, 2 ballestas, 3 dirección, 4 levas y ajustadores,
 * 5 quinta rueda, 6 limpiar exceso.
 */
const PUNTOS: Record<number, [number, number][]> = {
  1: [[300, 300], [420, 300]],
  2: [[90, 300], [200, 300], [430, 306], [560, 306]],
  3: [[145, 318], [118, 286]],
  4: [[470, 336], [520, 336]],
  5: [[495, 236]],
};
const TEXTO: Record<number, string> = {
  1: 'Crucetas y deslizante del cardán',
  2: 'Pasadores y gemelos de ballestas',
  3: 'Pivotes y terminales de dirección',
  4: 'Ejes de leva y ajustadores',
  5: 'Plato de la quinta rueda',
};

export default function EscenaEngraseCamion({ paso }: PropsEscena) {
  const puntos = PUNTOS[paso] ?? [];
  const objetivo = puntos[0] ?? [320, 200];

  return (
    <Lienzo titulo="Animación del engrase de chasis de camión">
      <rect x={0} y={390} width={640} height={50} fill="#2b3238" />
      {/* Cabina */}
      <path d="M50,140 L180,140 L200,200 L200,280 L50,280 Z" fill={C.carroceria} stroke={C.carroceriaBorde} strokeWidth={3} />
      <rect x={70} y={160} width={80} height={50} rx={4} fill="#5c7d96" />
      {/* Bastidor */}
      <rect x={40} y={282} width={570} height={22} fill="#33404a" stroke={C.gomaBorde} strokeWidth={2} />
      {/* Ballestas */}
      <path d="M90,300 Q145,334 200,300" stroke="#7a868f" strokeWidth={8} fill="none" />
      <path d="M430,306 Q495,342 560,306" stroke="#7a868f" strokeWidth={8} fill="none" />
      {/* Cardán */}
      <rect x={300} y={294} width={120} height={12} rx={6} fill={C.metal} />
      {/* Quinta rueda */}
      <rect x={455} y={240} width={80} height={14} rx={4} fill="#4a555e" stroke={C.gomaBorde} strokeWidth={2} />
      <rect x={470} y={254} width={50} height={28} fill="#3c464e" />
      {/* Ruedas */}
      {[145, 470, 545].map((x) => (
        <g key={x}>
          <circle cx={x} cy={350} r={46} fill={C.goma} stroke={C.gomaBorde} strokeWidth={4} />
          <circle cx={x} cy={350} r={22} fill="url(#metal)" />
        </g>
      ))}

      {/* Graseras visibles en el paso 0 */}
      {paso === 0 && Object.values(PUNTOS).flat().map(([x, y], i) => (
        <motion.circle key={i} cx={x} cy={y} r={6} fill={C.acento} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + i * 0.12 }} />
      ))}

      {/* Pistola de grasa */}
      {paso >= 1 && paso <= 5 && (
        <motion.g initial={{ x: 300 - objetivo[0], y: 80 - objetivo[1], opacity: 0 }} animate={{ x: 0, y: 0, opacity: 1 }} transition={{ duration: 1.1 }}>
          <g transform={`translate(${objetivo[0]} ${objetivo[1]})`}>
            <line x1={0} y1={0} x2={0} y2={-60} stroke={C.metalClaro} strokeWidth={4} />
            <rect x={-18} y={-150} width={36} height={92} rx={10} fill="#c0392b" stroke={C.gomaBorde} strokeWidth={2} />
            <motion.rect x={14} y={-120} width={50} height={10} rx={4} fill={C.metal}
              animate={{ rotate: [0, -18, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: 1.2 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'left center' }} />
          </g>
        </motion.g>
      )}
      {puntos.map(([x, y], i) => (
        <g key={i}>
          <Pulso x={x} y={y} retraso={1 + i * 0.3} />
          <motion.circle cx={x} cy={y + 2} r={6} fill="#e6c34a" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.8 + i * 0.3 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
        </g>
      ))}

      {paso === 0 && <Etiqueta x={90} y={300} tx={240} ty={60} texto="Limpia cada grasera antes de engrasar" />}
      {paso >= 1 && paso <= 5 && <Etiqueta x={objetivo[0]} y={objetivo[1]} tx={objetivo[0] > 320 ? 60 : 340} ty={60} texto={TEXTO[paso]} retraso={1.6} />}
      {paso === 6 && <Etiqueta x={470} y={336} tx={240} ty={60} texto="Limpia el exceso y registra el km" color={C.ok} />}
    </Lienzo>
  );
}
