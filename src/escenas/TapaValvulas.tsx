import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: culata vista de lado con la tapa de válvulas, su empaquetadura, pernos y bobinas.
 *  0 motor frío, 1 bobinas y mangueras fuera, 2 pernos (de afuera hacia el centro), 3 tapa fuera, 4 limpiar,
 *  5 sellador en esquinas, 6 empaquetadura nueva, 7 tapa y apriete en secuencia, 8 prueba sin fugas.
 */
const BOBINAS = [190, 280, 370, 460];
// Pernos y su orden de apriete: del centro hacia afuera.
const PERNOS = [
  { x: 310, n: 1 }, { x: 330, n: 2 }, { x: 230, n: 3 }, { x: 410, n: 4 }, { x: 150, n: 5 }, { x: 490, n: 6 },
];

export default function EscenaTapaValvulas({ paso }: PropsEscena) {
  const p = poses(paso);
  const tapaFuera = (s: number) => s >= 3 && s <= 6;
  return (
    <Lienzo titulo="Animación del cambio de empaquetadura de tapa de válvulas">
      {/* Culata y bloque */}
      <rect x={90} y={250} width={460} height={90} rx={8} fill="#4b555d" stroke="#2f3940" strokeWidth={3} />
      <rect x={110} y={340} width={420} height={80} fill="#3a444c" />
      {[170, 260, 350, 440].map((x) => <rect key={x} x={x} y={262} width={40} height={40} rx={6} fill="#2b3238" />)}
      {/* Superficie: sucia antes de limpiar */}
      <motion.rect x={96} y={246} width={448} height={8} rx={3} {...p((s) => ({ fill: s >= 4 ? '#c3ccd3' : '#6b4f1d' }), { delay: 0.6 })} />
      {/* Sellador en esquinas */}
      {paso >= 5 && paso <= 7 && [100, 540].map((x) => <motion.circle key={x} cx={x} cy={250} r={7} fill="#d14b3a" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6 }} />)}

      {/* Empaquetadura */}
      <motion.rect x={100} y={236} width={440} height={10} rx={4} fill={paso >= 6 ? '#2f5f86' : '#1a1d20'}
        {...p((s) => ({ y: tapaFuera(s) && s < 6 ? -120 : 0, opacity: tapaFuera(s) && s < 6 ? 0 : 1 }), { delay: 0.8 })} />

      {/* Tapa con pernos */}
      <motion.g {...p((s) => ({ y: tapaFuera(s) ? -150 : 0, opacity: tapaFuera(s) ? 0.25 : 1 }), { delay: 0.8 })}>
        <path d="M100,236 L540,236 L530,170 Q520,150 490,150 L150,150 Q120,150 110,170 Z" fill="#59646d" stroke="#2f3940" strokeWidth={3} />
        <text x={320} y={200} textAnchor="middle" fill="#a7b3bc" fontSize={11} fontWeight={700} letterSpacing={3}>TAPA DE VÁLVULAS</text>
        {PERNOS.map((b) => <circle key={b.x} cx={b.x} cy={226} r={7} fill={C.metalClaro} stroke="#4b555d" strokeWidth={2} />)}
        <path d="M520,170 C560,160 590,130 620,120" stroke="#15191c" strokeWidth={10} fill="none" />
      </motion.g>

      {/* Bobinas */}
      {BOBINAS.map((x, i) => (
        <motion.g key={x} {...p((s) => ({ y: s >= 1 && s <= 7 ? -110 : 0, opacity: s >= 1 && s <= 7 ? 0.25 : 1 }), { delay: 0.3 + i * 0.12 })}>
          <rect x={x - 12} y={110} width={24} height={60} rx={5} fill="#1f2428" stroke="#3a444c" strokeWidth={2} />
          <rect x={x - 16} y={102} width={32} height={14} rx={3} fill="#2b3238" />
        </motion.g>
      ))}

      {/* Números de secuencia de apriete */}
      {(paso === 2 || paso === 7) && PERNOS.map((b, i) => (
        <motion.g key={b.x} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8 + (paso === 2 ? PERNOS.length - 1 - i : i) * 0.35 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
          <circle cx={b.x} cy={paso === 7 ? 226 : 226} r={11} fill={paso === 7 ? C.ok : C.acento} />
          <text x={b.x} y={230} textAnchor="middle" fill="#11161a" fontSize={12} fontWeight={800}>{paso === 7 ? b.n : PERNOS.length + 1 - b.n}</text>
        </motion.g>
      ))}
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0: return <Etiqueta x={320} y={200} tx={40} ty={40} texto="Trabaja con el motor frío" color={C.info} />;
    case 1: return <Etiqueta x={BOBINAS[1]} y={60} tx={420} ty={40} texto="Bobinas, PCV y conectores fuera" retraso={1} />;
    case 2: return <Etiqueta x={150} y={226} tx={40} ty={404} texto="Suelta de afuera hacia el centro" />;
    case 3: return <Etiqueta x={320} y={90} tx={40} ty={40} texto="Levanta derecho, sin palanca en la junta" retraso={1} />;
    case 4: return <><Pulso x={320} y={250} r={22} color={C.ok} retraso={0.6} /><Etiqueta x={320} y={250} tx={40} ty={404} texto="Superficie limpia, sin rayar" color={C.ok} retraso={0.8} /></>;
    case 5: return <Etiqueta x={540} y={250} tx={420} ty={404} texto="Sellador solo en los escalones" color={C.peligro} retraso={0.8} />;
    case 6: return <Etiqueta x={320} y={241} tx={40} ty={404} texto="Empaquetadura en su canal" color={C.info} retraso={1} />;
    case 7: return <LlaveTorque x={310} y={226} valor="del centro hacia afuera" angulo={-20} />;
    case 8: return <Etiqueta x={320} y={236} tx={40} ty={404} texto="Motor caliente: sin filtraciones" color={C.ok} />;
    default: return null;
  }
}
