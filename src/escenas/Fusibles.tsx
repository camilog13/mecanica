import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: caja de fusibles abierta con su diagrama en la tapa.
 * Pasos: 0 ubicar caja, 1 diagrama, 2 sacar con pinza, 3 revisar, 4 poner nuevo, 5 probar y relé.
 */
const COLORES = ['#d94a4a', '#4fb3ff', '#e6c34a', '#3ccf7a', '#d94a4a', '#f2f2f2', '#4fb3ff', '#e6c34a'];
const AMP = ['10', '15', '20', '30', '10', '25', '15', '20'];
const X0 = 150;
const Y0 = 180;
const OBJ = 2; // fusible que se cambia

function Fusible({ color, amp, quemado = false }: { color: string; amp: string; quemado?: boolean }) {
  return (
    <g>
      <rect x={-14} y={-26} width={28} height={40} rx={4} fill={color} stroke={C.gomaBorde} strokeWidth={1.5} />
      <text y={-6} textAnchor="middle" fill="#1b1b1b" fontSize={11} fontWeight={800}>{amp}</text>
      <rect x={-10} y={14} width={6} height={16} fill={C.metalClaro} />
      <rect x={4} y={14} width={6} height={16} fill={C.metalClaro} />
      {quemado && <path d="M-6,2 L-1,-2 M1,4 L6,0" stroke="#222" strokeWidth={2} />}
    </g>
  );
}

export default function EscenaFusibles({ paso }: PropsEscena) {
  const p = poses(paso);
  return (
    <Lienzo titulo="Animación del cambio de un fusible">
      <rect x={110} y={120} width={420} height={260} rx={18} fill="#2b3238" stroke="#3d4952" strokeWidth={3} />
      {/* Relés */}
      {[0, 1].map((k) => <rect key={k} x={370 + k * 70} y={260} width={54} height={60} rx={6} fill="#3a3f45" stroke="#555" strokeWidth={2} />)}
      <text x={420} y={345} textAnchor="middle" fill={C.linea} fontSize={11}>RELÉS</text>
      {/* Fusibles */}
      {COLORES.map((c, i) => {
        const x = X0 + (i % 4) * 44;
        const y = Y0 + Math.floor(i / 4) * 80;
        if (i === OBJ) return null;
        return <g key={i} transform={`translate(${x} ${y})`}><Fusible color={c} amp={AMP[i]} /></g>;
      })}
      {/* Fusible quemado: sale en el paso 2 */}
      <motion.g {...p((s) => (s <= 1 ? { x: X0 + OBJ * 44, y: Y0, opacity: 1 } : s <= 3 ? { x: 580, y: Y0 + 20, opacity: 1 } : { x: 580, y: Y0 + 20, opacity: 0 }), { delay: paso === 2 ? 0.6 : 0 })}>
        <Fusible color={COLORES[OBJ]} amp={AMP[OBJ]} quemado />
      </motion.g>
      <motion.g {...p((s) => (s >= 4 ? { x: X0 + OBJ * 44, y: Y0, opacity: 1 } : { x: X0 + OBJ * 44, y: Y0 - 120, opacity: 0 }), { delay: 0.4 })}>
        <Fusible color={COLORES[OBJ]} amp={AMP[OBJ]} />
      </motion.g>
      {/* Pinza */}
      <motion.g {...p((s) => (s === 2 ? { x: 580, y: Y0 - 20, opacity: 1 } : { x: X0 + OBJ * 44, y: Y0 - 40, opacity: 0 }), { delay: paso === 2 ? 0.6 : 0 })}>
        <rect x={-10} y={-60} width={8} height={50} fill="#f2f2f2" />
        <rect x={2} y={-60} width={8} height={50} fill="#f2f2f2" />
      </motion.g>
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  const obj = { x: X0 + OBJ * 44, y: Y0 };
  switch (paso) {
    case 0:
      return <Etiqueta x={320} y={130} tx={40} ty={40} texto="Una caja en el motor y otra en la cabina" />;
    case 1:
      return (
        <>
          <Detalle x={420} y={20} w={200} h={110} titulo="Diagrama de la tapa">
            <text x={14} y={24} fill={C.texto} fontSize={11}>F3  20 A  Encendedor</text>
            <text x={14} y={44} fill={C.texto} fontSize={11}>F4  30 A  Vidrios</text>
            <text x={14} y={64} fill={C.texto} fontSize={11}>F5  10 A  Luz patente</text>
          </Detalle>
          <Pulso x={obj.x} y={obj.y} r={26} />
        </>
      );
    case 2:
      return <Etiqueta x={obj.x} y={obj.y} tx={40} ty={40} texto="Tira derecho con la pinza" />;
    case 3:
      return (
        <Detalle x={40} y={20} w={300} h={90} titulo="Filamento a contraluz">
          <path d="M40,30 Q60,10 80,30 T120,30" stroke={C.ok} strokeWidth={3} fill="none" />
          <text x={34} y={56} fill={C.ok} fontSize={11}>Bueno</text>
          <path d="M170,30 Q185,14 196,24 M206,30 Q220,40 240,30" stroke={C.peligro} strokeWidth={3} fill="none" />
          <text x={172} y={56} fill={C.peligro} fontSize={11}>Cortado</text>
        </Detalle>
      );
    case 4:
      return <Etiqueta x={obj.x} y={obj.y} tx={40} ty={40} texto="Mismo amperaje: nunca mayor" color={C.peligro} retraso={1} />;
    case 5:
      return (
        <>
          <Pulso x={397} y={290} r={30} color={C.info} />
          <Etiqueta x={397} y={290} tx={360} ty={420} texto="Si sigue igual, prueba otro relé idéntico" color={C.info} />
        </>
      );
    default:
      return null;
  }
}
