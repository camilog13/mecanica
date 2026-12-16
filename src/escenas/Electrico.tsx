import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, Lienzo, LlaveDado, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: motor visto de frente con batería, alternador movido por la correa y motor de partida junto a la caja.
 *  0 negativo de batería, 1 alternador, 2 correa fuera del alternador, 3 cables del alternador, 4 alternador fuera,
 *  5 motor de partida, 6 cables de partida, 7 partida fuera, 8 montaje y torque, 9 medir voltaje.
 */
const ALT = { x: 450, y: 140, r: 46 };
const CIG = { x: 330, y: 320, r: 40 };
const NEG = { x: 80, y: 72 };
const POS = { x: 150, y: 72 };
const PARTIDA = { x: 170, y: 340 };

export default function EscenaElectrico({ paso }: PropsEscena) {
  const p = poses(paso);
  return (
    <Lienzo titulo="Animación del cambio de alternador y motor de partida">
      {/* Motor y caja */}
      <rect x={230} y={90} width={200} height={290} rx={18} fill="#3a444c" stroke="#2a3238" strokeWidth={3} />
      <text x={330} y={200} textAnchor="middle" fill="#8a99a6" fontSize={12} fontWeight={700} letterSpacing={2}>MOTOR</text>
      <path d="M90,260 L230,230 L230,400 L90,380 Z" fill="#4b555d" stroke="#2a3238" strokeWidth={3} />
      <text x={150} y={300} textAnchor="middle" fill="#a7b3bc" fontSize={11} fontWeight={700} letterSpacing={1}>CAJA</text>

      {/* Batería */}
      <rect x={50} y={80} width={130} height={80} rx={8} fill="#1d2226" stroke="#4b555d" strokeWidth={3} />
      <rect x={POS.x - 10} y={POS.y - 4} width={20} height={14} rx={3} fill="#c8322b" />
      <motion.rect x={NEG.x - 10} y={NEG.y - 4} width={20} height={14} rx={3} fill="#22282d" stroke={C.metalClaro} strokeWidth={2}
        {...p((s) => ({ y: s >= 0 && s <= 8 ? -26 : 0 }), { delay: 0.5 })} />

      {/* Cables B+ */}
      <path d={`M${POS.x},${POS.y} C250,40 380,60 ${ALT.x - 20},${ALT.y + 30}`} fill="none" stroke="#c8322b" strokeWidth={5} opacity={paso === 4 ? 0.2 : 1} />
      <path d={`M${POS.x},${POS.y + 6} C200,180 120,250 ${PARTIDA.x + 20},${PARTIDA.y - 16}`} fill="none" stroke="#c8322b" strokeWidth={6} opacity={paso === 7 ? 0.2 : 1} />

      {/* Correa */}
      <motion.path d={`M${ALT.x - 22},${ALT.y - 16} L${CIG.x - 38},${CIG.y - 6} A${CIG.r},${CIG.r} 0 0 0 ${CIG.x + 30},${CIG.y + 26} L${ALT.x + 42},${ALT.y + 18} A22,22 0 0 0 ${ALT.x - 22},${ALT.y - 16}`}
        fill="none" stroke="#15191c" strokeWidth={9}
        {...p((s) => ({ opacity: s >= 2 && s <= 4 ? 0.15 : 1 }), { delay: 0.6 })} />
      <circle cx={CIG.x} cy={CIG.y} r={CIG.r} fill="#7f8b95" stroke="#4b555d" strokeWidth={3} />

      {/* Alternador */}
      <motion.g {...p((s) => ({ x: s === 4 ? 140 : 0, opacity: s === 4 ? 0.3 : 1 }), { delay: 0.8 })}>
        <circle cx={ALT.x} cy={ALT.y} r={ALT.r} fill={paso >= 8 && paso <= 9 ? '#9fb3c4' : '#b9c2c9'} stroke="#6d7a85" strokeWidth={4} />
        {[-24, -8, 8, 24].map((d) => <line key={d} x1={ALT.x + d} x2={ALT.x + d} y1={ALT.y - 34} y2={ALT.y + 34} stroke="#7f8b95" strokeWidth={4} />)}
        <circle cx={ALT.x} cy={ALT.y} r={22} fill="#4b555d" stroke="#2a3238" strokeWidth={3} />
        <rect x={ALT.x + 30} y={ALT.y - 50} width={24} height={20} rx={4} fill="#22282d" stroke={C.info} strokeWidth={2} />
      </motion.g>

      {/* Motor de partida */}
      <motion.g {...p((s) => ({ x: s === 7 ? -110 : 0, y: s === 7 ? 40 : 0, opacity: s === 7 ? 0.3 : 1 }), { delay: 0.8 })}>
        <rect x={PARTIDA.x - 70} y={PARTIDA.y - 24} width={110} height={48} rx={22} fill={paso >= 8 && paso <= 9 ? '#9fb3c4' : '#8a959e'} stroke="#56616a" strokeWidth={3} />
        <rect x={PARTIDA.x - 60} y={PARTIDA.y - 48} width={70} height={26} rx={12} fill="#6d7a85" stroke="#4b555d" strokeWidth={2} />
        <rect x={PARTIDA.x + 40} y={PARTIDA.y - 10} width={30} height={20} fill="#56616a" />
      </motion.g>
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0: return <><Pulso x={NEG.x} y={NEG.y - 26} r={16} color={C.peligro} retraso={1} /><Etiqueta x={NEG.x} y={NEG.y - 26} tx={40} ty={404} texto="Primero el negativo" color={C.peligro} retraso={1} /></>;
    case 1: return <><Pulso x={ALT.x} y={ALT.y} r={50} /><Etiqueta x={ALT.x} y={ALT.y} tx={470} ty={404} texto="Alternador" /></>;
    case 2: return <Etiqueta x={ALT.x - 20} y={ALT.y + 40} tx={470} ty={404} texto="Destensa y saca la correa" retraso={1} />;
    case 3: return <><LlaveDado x={ALT.x + 42} y={ALT.y - 40} largo={80} angulo={-40} /><Etiqueta x={ALT.x + 42} y={ALT.y - 40} tx={40} ty={404} texto="Tuerca B+ y conector" /></>;
    case 4: return <Etiqueta x={ALT.x + 140} y={ALT.y} tx={470} ty={404} texto="Compara polea y conector" retraso={1.2} />;
    case 5: return <><Pulso x={PARTIDA.x - 15} y={PARTIDA.y} r={50} /><Etiqueta x={PARTIDA.x} y={PARTIDA.y} tx={470} ty={404} texto="Motor de partida, junto a la caja" /></>;
    case 6: return <><LlaveDado x={PARTIDA.x + 20} y={PARTIDA.y - 16} largo={80} angulo={-60} /><Etiqueta x={PARTIDA.x + 20} y={PARTIDA.y - 16} tx={470} ty={404} texto="Cable grueso y conector del solenoide" /></>;
    case 7: return <Etiqueta x={PARTIDA.x - 110} y={PARTIDA.y + 40} tx={470} ty={404} texto="Sostenlo al sacar el último perno" color={C.peligro} retraso={1.2} />;
    case 8: return <LlaveTorque x={ALT.x} y={ALT.y + 40} valor="torque del manual" angulo={30} />;
    case 9:
      return (
        <Detalle x={420} y={240} w={190} h={110} titulo="Multímetro en batería">
          <motion.text x={20} y={56} fill={C.ok} fontSize={34} fontWeight={800} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>14,2 V</motion.text>
          <text x={20} y={76} fill="#9fb0bd" fontSize={11}>motor en marcha</text>
        </Detalle>
      );
    default: return null;
  }
}
