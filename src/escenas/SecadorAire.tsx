import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, Pivote, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: compresor, secador de aire y estanques.
 * Pasos: 0 calzado y motor apagado, 1 vaciar estanques, 2 sacar cartucho, 3 limpiar sellos,
 * 4 cartucho nuevo, 5 cargar y purga del secador, 6 purga diaria.
 */
const SX = 300; // secador

function Estanque({ x, y, etiqueta }: { x: number; y: number; etiqueta: string }) {
  return (
    <g>
      <rect x={x} y={y} width={150} height={54} rx={27} fill="#3c4954" stroke={C.carroceriaBorde} strokeWidth={2} />
      <text x={x + 75} y={y + 32} textAnchor="middle" fill={C.texto} fontSize={12} fontWeight={700}>{etiqueta}</text>
      <rect x={x + 69} y={y + 54} width={12} height={14} fill={C.metal} />
    </g>
  );
}

export default function EscenaSecadorAire({ paso }: PropsEscena) {
  const p = poses(paso);
  const viejo = (s: number) => s <= 1;
  const nuevo = (s: number) => s >= 4;
  const drenando = paso === 1 || paso === 6;
  const presion = (s: number) => (s === 0 ? 120 : s >= 5 ? 125 : 0);

  return (
    <Lienzo titulo="Animación del cambio de cartucho del secador de aire">
      {/* Compresor */}
      <rect x={40} y={110} width={110} height={90} rx={10} fill="#4a555e" stroke={C.gomaBorde} strokeWidth={2} />
      <text x={95} y={160} textAnchor="middle" fill={C.texto} fontSize={12} fontWeight={700}>COMPRESOR</text>
      <path d={`M150,150 L${SX - 50},150`} stroke={C.goma} strokeWidth={10} fill="none" />
      <path d={`M${SX + 50},300 L430,300 L430,320`} stroke={C.goma} strokeWidth={10} fill="none" />
      <path d={`M430,320 L430,330 M380,330 L520,330`} stroke={C.goma} strokeWidth={8} fill="none" />

      {/* Cuerpo del secador */}
      <rect x={SX - 50} y={230} width={100} height={110} rx={8} fill="#5d6870" stroke={C.gomaBorde} strokeWidth={2} />
      <motion.rect x={SX - 46} y={226} width={92} height={8} rx={4} fill={C.acento}
        {...p((s) => ({ opacity: s === 3 ? 1 : 0 }), { delay: 0.4 })} />
      {/* Válvula de purga del secador */}
      <rect x={SX - 12} y={340} width={24} height={18} fill={C.metalOsc} />
      <motion.g initial={{ opacity: 0 }} animate={paso === 5 ? { opacity: [0, 1, 0], y: [0, 30] } : { opacity: 0 }}
        transition={{ duration: 0.9, repeat: Infinity, repeatDelay: 0.8, delay: 1.2 }}>
        <ellipse cx={SX} cy={372} rx={26} ry={10} fill="#cfe7f7" opacity={0.6} />
      </motion.g>

      {/* Cartucho viejo */}
      <motion.g {...p((s) => (viejo(s) ? { opacity: 1, y: 0, rotate: 0 } : { opacity: 0, y: -120, rotate: -40 }), { duration: 1.4 })}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <rect x={SX - 44} y={110} width={88} height={122} rx={16} fill="#4a5258" stroke={C.gomaBorde} strokeWidth={2} />
        <text x={SX} y={176} textAnchor="middle" fill="#9aa5ae" fontSize={11} fontWeight={700}>USADO</text>
      </motion.g>
      {/* Cartucho nuevo */}
      <motion.g {...p((s) => (nuevo(s) ? { opacity: 1, y: 0 } : { opacity: 0, y: -140 }), { duration: 1.3, delay: paso === 4 ? 0.3 : 0 })}>
        <rect x={SX - 44} y={110} width={88} height={122} rx={16} fill="#2f6fa8" stroke={C.gomaBorde} strokeWidth={2} />
        <text x={SX} y={176} textAnchor="middle" fill={C.texto} fontSize={11} fontWeight={700}>NUEVO</text>
      </motion.g>

      {/* Estanques */}
      <Estanque x={380} y={340} etiqueta="Estanque 1" />
      <Estanque x={40} y={340} etiqueta="Estanque 2" />
      {drenando && [455, 115].map((x, i) => (
        <motion.circle key={x} cx={x} r={5} fill="#7fb7e0" initial={{ cy: 412, opacity: 0 }}
          animate={{ cy: [412, 436], opacity: [1, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 + i * 0.2 }} />
      ))}

      {/* Manómetro */}
      <circle cx={540} cy={120} r={52} fill="#11161a" stroke={C.metal} strokeWidth={4} />
      <text x={540} y={160} textAnchor="middle" fill={C.linea} fontSize={11}>psi</text>
      <Pivote x={540} y={120} r={46} {...p((s) => ({ rotate: -120 + presion(s) * 1.6 }), { duration: 1.6 })}>
        <line x1={0} y1={0} x2={0} y2={-40} stroke={C.acento} strokeWidth={4} strokeLinecap="round" />
      </Pivote>

      {paso === 0 && <Etiqueta x={95} y={150} tx={40} ty={40} texto="Motor apagado y ruedas calzadas" />}
      {paso === 1 && <Etiqueta x={455} y={410} tx={400} ty={40} texto="Abre las purgas: 0 psi" color={C.info} />}
      {paso === 2 && <Etiqueta x={SX} y={120} tx={40} ty={40} texto="Gira el cartucho a la izquierda" />}
      {paso === 3 && <><Pulso x={SX} y={230} /><Etiqueta x={SX} y={230} tx={40} ty={40} texto="Limpia la base y lubrica el sello" /></>}
      {paso === 4 && <Etiqueta x={SX} y={160} tx={40} ty={40} texto="Apriete a mano según el fabricante" color={C.ok} />}
      {paso === 5 && <Etiqueta x={SX} y={360} tx={40} ty={40} texto="Al cortar el compresor, el secador purga" color={C.info} />}
      {paso === 6 && <Etiqueta x={115} y={410} tx={40} ty={40} texto="Purga diaria: sin agua ni aceite" color={C.ok} />}
    </Lienzo>
  );
}
