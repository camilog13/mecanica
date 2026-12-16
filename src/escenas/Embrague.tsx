import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: motor y caja manual vistos de lado, con el conjunto de embrague en despiece entre ambos.
 *  0 soportar motor, 1 caja separándose, 2 plato fuera, 3 disco fuera, 4 revisar volante, 5 centrador,
 *  6 plato en cruz, 7 rodamiento, 8 caja montada, 9 purgar y probar.
 */
const Y = 230;

export default function EscenaEmbrague({ paso }: PropsEscena) {
  const p = poses(paso);
  const caja = (s: number) => (s >= 1 && s <= 7 ? 150 : 0);
  const plato = (s: number) => (s >= 2 && s <= 4 ? 120 : 0);
  const disco = (s: number) => (s >= 3 && s <= 4 ? 90 : 0);
  const nuevo = paso >= 5;
  return (
    <Lienzo titulo="Animación del cambio de kit de embrague">
      {/* Motor */}
      <rect x={20} y={110} width={170} height={240} rx={14} fill="#3a444c" stroke="#2a3238" strokeWidth={3} />
      <text x={105} y={234} textAnchor="middle" fill="#8a99a6" fontSize={12} fontWeight={700} letterSpacing={2}>MOTOR</text>
      {/* Soporte bajo el motor */}
      <rect x={70} y={350} width={70} height={60} fill="#c9a338" opacity={paso === 0 ? 1 : 0.5} />
      {/* Volante */}
      <rect x={190} y={Y - 110} width={22} height={220} rx={6} fill={paso === 4 ? '#c3ccd3' : '#8a959e'} stroke="#56616a" strokeWidth={3} />
      {/* Disco */}
      <motion.g {...p((s) => ({ x: disco(s), y: disco(s) ? 60 : 0, opacity: disco(s) ? 0.3 : 1 }), { delay: 0.6 })}>
        <rect x={216} y={Y - 90} width={12} height={180} rx={4} fill={nuevo ? '#2f5f86' : '#5a4636'} />
        <rect x={214} y={Y - 16} width={18} height={32} fill="#6d7a85" />
      </motion.g>
      {/* Centrador */}
      {paso === 5 && <motion.rect x={150} y={Y - 6} width={120} height={12} rx={5} fill="#f3c300" initial={{ x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.6 }} />}
      {/* Plato de presión */}
      <motion.g {...p((s) => ({ x: plato(s), opacity: plato(s) ? 0.35 : 1 }), { delay: 0.6 })}>
        <path d={`M232,${Y - 100} L262,${Y - 100} L278,${Y - 40} L278,${Y + 40} L262,${Y + 100} L232,${Y + 100} Z`} fill={nuevo ? '#9fb3c4' : '#7f8b95'} stroke="#4b555d" strokeWidth={3} />
        {[-80, -40, 40, 80].map((d) => <circle key={d} cx={244} cy={Y + d} r={5} fill={C.metalClaro} />)}
      </motion.g>
      {/* Caja con rodamiento y eje */}
      <motion.g {...p((s) => ({ x: caja(s) }), { delay: 0.8, duration: 1.6 })}>
        <rect x={290} y={Y - 6} width={60} height={12} fill="#8a959e" />
        <rect x={286} y={Y - 18} width={20} height={36} rx={5} fill={paso >= 7 ? '#9fb3c4' : '#6d7a85'} />
        <path d={`M320,${Y - 120} L400,${Y - 120} L600,${Y - 70} L600,${Y + 80} L400,${Y + 120} L320,${Y + 120} Z`} fill="#4b555d" stroke="#2a3238" strokeWidth={3} />
        <text x={470} y={Y + 4} textAnchor="middle" fill="#a7b3bc" fontSize={12} fontWeight={700} letterSpacing={2}>CAJA</text>
        <rect x={420} y={Y + 100} width={90} height={60} fill="#c9a338" opacity={0.7} />
      </motion.g>
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0: return <Etiqueta x={105} y={350} tx={40} ty={40} texto="Sostén el motor antes de soltar la caja" color={C.acento} />;
    case 1: return <Etiqueta x={470} y={340} tx={420} ty={404} texto="Separa derecho, sin colgar del eje" color={C.peligro} retraso={1.6} />;
    case 2: return <Etiqueta x={370} y={Y - 100} tx={420} ty={40} texto="Suelta el plato en cruz, de a poco" retraso={1} />;
    case 3: return <Etiqueta x={316} y={Y + 60} tx={420} ty={404} texto="Disco gastado fuera" retraso={1} />;
    case 4: return <><Pulso x={201} y={Y} r={30} /><Etiqueta x={201} y={Y - 100} tx={40} ty={40} texto="Revisa el volante: grietas o zonas azules" /></>;
    case 5: return <Etiqueta x={240} y={Y} tx={40} ty={404} texto="Centrador hasta el fondo" color={C.acento} retraso={1} />;
    case 6: return <LlaveTorque x={244} y={Y - 80} valor="en cruz, por etapas" angulo={-30} />;
    case 7: return <Etiqueta x={296} y={Y} tx={420} ty={40} texto="Rodamiento nuevo" color={C.ok} retraso={1} />;
    case 8: return <Etiqueta x={350} y={Y} tx={420} ty={40} texto="Caja derecha, eje en las estrías" color={C.ok} retraso={1.4} />;
    case 9: return <Etiqueta x={350} y={Y} tx={40} ty={40} texto="Purga o regula y prueba cada cambio" color={C.ok} />;
    default: return null;
  }
}
