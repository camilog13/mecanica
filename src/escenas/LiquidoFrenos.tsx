import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, FlechaGiro, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: depósito y bomba de freno a la izquierda, cáliper con purgador a la derecha.
 * Pasos: 0 depósito, 1 ruedas, 2 orden, 3 manguera, 4 purgar, 5 nivel, 6 cada rueda,
 * 7 pedal, 8 terminar.
 */
const DEP = { x: 70, y: 80, w: 110, h: 70 };
const CAL = { x: 420, y: 170 };
const PURG = { x: CAL.x + 60, y: CAL.y + 10 };
const VIEJO = '#5a3a1a';
const NUEVO = '#e8c77a';

export default function EscenaLiquidoFrenos({ paso }: PropsEscena) {
  const p = poses(paso);
  const nivel = (s: number) => (s === 5 ? 0.25 : 0.8);
  const colorDep = paso >= 1 || paso === 0 ? NUEVO : VIEJO;

  return (
    <Lienzo titulo="Animación del cambio de líquido de frenos">
      {/* Bomba de freno y depósito */}
      <rect x={DEP.x - 10} y={DEP.y + DEP.h} width={DEP.w + 20} height={46} rx={8} fill="#6d7a85" />
      <rect x={DEP.x} y={DEP.y} width={DEP.w} height={DEP.h} rx={10} fill="#e9eef2" opacity={0.25} stroke="#c7d0d6" strokeWidth={3} />
      <clipPath id="clip-lf"><rect x={DEP.x + 3} y={DEP.y + 3} width={DEP.w - 6} height={DEP.h - 6} rx={8} /></clipPath>
      <g clipPath="url(#clip-lf)">
        <motion.rect x={DEP.x} width={DEP.w}
          {...p((s) => ({ y: DEP.y + DEP.h - DEP.h * nivel(s), height: DEP.h * nivel(s), fill: s === 0 ? VIEJO : colorDep }), { delay: 0.6, duration: 1.4 })} />
      </g>
      <text x={DEP.x + DEP.w + 8} y={DEP.y + 18} fill={C.texto} fontSize={10}>MAX</text>
      <text x={DEP.x + DEP.w + 8} y={DEP.y + 56} fill={C.texto} fontSize={10}>MIN</text>
      <rect x={DEP.x + 36} y={DEP.y - 14} width={38} height={14} rx={4} fill="#1f2428" />
      {/* Cañería */}
      <path d={`M${DEP.x + DEP.w + 10},${DEP.y + DEP.h + 30} C300,${DEP.y + DEP.h + 30} 300,${CAL.y + 40} ${CAL.x},${CAL.y + 40}`} stroke="#9aa5ae" strokeWidth={5} fill="none" />

      {/* Disco y cáliper */}
      <circle cx={CAL.x - 20} cy={CAL.y + 90} r={110} fill="url(#metal)" stroke={C.metalOsc} strokeWidth={3} />
      <rect x={CAL.x} y={CAL.y} width={90} height={150} rx={18} fill="#c8473f" stroke="#7d2621" strokeWidth={3} />
      <circle cx={PURG.x} cy={PURG.y} r={9} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />

      {/* Rueda */}
      <motion.g {...p((s) => (s === 0 || s === 8 ? { opacity: 1, x: 0 } : { opacity: 0, x: 260 }), { delay: paso === 1 ? 0.6 : 0.2 })}>
        <circle cx={CAL.x - 20} cy={CAL.y + 90} r={150} fill={C.goma} stroke={C.gomaBorde} strokeWidth={5} />
        <circle cx={CAL.x - 20} cy={CAL.y + 90} r={100} fill="url(#metal)" />
      </motion.g>

      {/* Manguera y botella */}
      <motion.g {...p((s) => ({ opacity: s >= 3 && s <= 6 ? 1 : 0 }), { delay: paso === 3 ? 0.4 : 0 })}>
        <path d={`M${PURG.x},${PURG.y} C${PURG.x + 60},${PURG.y - 40} ${PURG.x + 90},${PURG.y + 120} 560,330`} stroke="#d9eef7" strokeOpacity={0.6} strokeWidth={8} fill="none" />
        <rect x={530} y={320} width={60} height={86} rx={10} fill="#d9eef7" opacity={0.25} stroke="#c7d0d6" strokeWidth={2} />
        <rect x={534} y={376} width={52} height={26} fill={VIEJO} opacity={0.8} />
      </motion.g>

      <Capa paso={paso} />
    </Lienzo>
  );
}

function Pedal({ x, y, ciclo = true }: { x: number; y: number; ciclo?: boolean }) {
  return (
    <Detalle x={x} y={y} w={170} h={140} titulo="Ayudante: pedal" retraso={0.2}>
      <rect x={72} y={6} width={10} height={50} fill={C.metalOsc} />
      <motion.g initial={{ rotate: 0 }} animate={ciclo ? { rotate: [0, 22, 22, 0] } : { rotate: 6 }} transition={{ duration: 2.4, times: [0, 0.2, 0.7, 1], repeat: Infinity }}
        style={{ transformBox: 'view-box', transformOrigin: '77px 6px' }}>
        <rect x={72} y={6} width={10} height={70} fill={C.metal} />
        <rect x={52} y={72} width={52} height={12} rx={4} fill={C.goma} stroke={C.metal} strokeWidth={2} />
      </motion.g>
    </Detalle>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return (
        <g>
          <motion.g initial={{ y: -60, opacity: 0 }} animate={{ y: [-60, 0, 0, -60], opacity: [0, 1, 1, 0] }} transition={{ duration: 2.4, times: [0, 0.3, 0.7, 1] }}>
            <rect x={DEP.x + 50} y={DEP.y - 90} width={14} height={110} rx={4} fill="#e9eef2" opacity={0.8} />
          </motion.g>
          <Etiqueta x={DEP.x + DEP.w / 2} y={DEP.y + 30} tx={260} ty={40} texto="Saca el líquido viejo con jeringa" retraso={0.4} />
          <Etiqueta x={DEP.x + DEP.w / 2} y={DEP.y + 50} tx={110} ty={420} texto="Rellena con líquido nuevo hasta MAX" color={C.ok} retraso={2.2} />
        </g>
      );
    case 2:
      return (
        <Detalle x={240} y={20} w={200} h={200} titulo="Orden habitual" retraso={0.2}>
          <rect x={70} y={20} width={60} height={130} rx={18} fill="#3a4a58" stroke={C.carroceriaBorde} strokeWidth={2} />
          {[{ x: 60, y: 40, n: 4 }, { x: 140, y: 40, n: 3 }, { x: 60, y: 130, n: 2 }, { x: 140, y: 130, n: 1 }].map((r, k) => (
            <motion.g key={k} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + (4 - r.n) * 0.4 }}>
              <rect x={r.x - 10} y={r.y - 16} width={20} height={32} rx={5} fill={C.goma} stroke={C.acento} strokeWidth={2} />
              <text x={r.x + (r.x < 100 ? -22 : 22)} y={r.y + 5} textAnchor="middle" fill={C.acento} fontSize={14} fontWeight={900}>{r.n}</text>
            </motion.g>
          ))}
          <text x={100} y={14} textAnchor="middle" fill={C.texto} fontSize={9}>FRENTE</text>
          <text x={100} y={166} textAnchor="middle" fill={C.texto} fontSize={9}>De la más lejana a la más cercana</text>
        </Detalle>
      );
    case 3:
      return (
        <g>
          <Pulso x={PURG.x} y={PURG.y} r={14} />
          <Etiqueta x={PURG.x} y={PURG.y} tx={560} ty={60} texto="Purgador con manguera transparente" retraso={0.6} />
          <Etiqueta x={560} y={390} tx={560} ty={420} texto="Extremo sumergido" color={C.info} retraso={1.2} />
        </g>
      );
    case 4:
      return (
        <g>
          <Pedal x={200} y={30} />
          <FlechaGiro x={PURG.x} y={PURG.y} r={22} retraso={0.5} />
          {Array.from({ length: 8 }, (_, k) => (
            <motion.circle key={k} r={k % 3 === 0 ? 5 : 3.5} fill={k < 4 ? VIEJO : NUEVO} stroke="#fff" strokeWidth={k % 3 === 0 ? 1.5 : 0}
              initial={{ cx: PURG.x, cy: PURG.y, opacity: 0 }}
              animate={{ cx: [PURG.x, PURG.x + 70, 560], cy: [PURG.y, PURG.y + 30, 330], opacity: [0, 1, 0] }}
              transition={{ delay: 0.6 + k * 0.25, duration: 1.6, repeat: Infinity, repeatDelay: 1 }} />
          ))}
          <Etiqueta x={PURG.x} y={PURG.y} tx={560} ty={420} texto="Hasta que salga limpio y sin burbujas" color={C.ok} retraso={1.4} />
        </g>
      );
    case 5:
      return <Etiqueta x={DEP.x + DEP.w / 2} y={DEP.y + 60} tx={300} ty={40} texto="Nunca bajo el MIN: rellena seguido" color={C.peligro} retraso={1.2} />;
    case 6:
      return (
        <Detalle x={240} y={20} w={200} h={120} titulo="Rueda por rueda" retraso={0.2}>
          {[1, 2, 3, 4].map((n, k) => (
            <motion.g key={n} initial={{ opacity: 0.25 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + k * 0.5 }}>
              <rect x={16 + k * 44} y={16} width={36} height={36} rx={8} fill="#26313a" stroke={C.ok} strokeWidth={2} />
              <text x={34 + k * 44} y={40} textAnchor="middle" fill={C.ok} fontSize={14} fontWeight={900}>{n}</text>
            </motion.g>
          ))}
          <text x={16} y={74} fill={C.texto} fontSize={11}>Purgador firme y con capuchón</text>
        </Detalle>
      );
    case 7:
      return (
        <g>
          <Pedal x={240} y={30} ciclo={false} />
          <Etiqueta x={325} y={160} tx={560} ty={60} texto="Pedal firme y alto" color={C.ok} retraso={0.8} />
        </g>
      );
    case 8:
      return <Etiqueta x={DEP.x + DEP.w / 2} y={DEP.y + 20} tx={300} ty={40} texto="Nivel en MAX y tapa bien cerrada" color={C.ok} retraso={1} />;
    default:
      return null;
  }
}
