import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, Lienzo, LlaveDado, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: escape visto de lado, desde el múltiple hasta el catalizador, con el sensor anterior (1) y posterior (2).
 *  0 leer código, 1 ubicar sensores, 2 conector, 3 llave especial, 4 sensor fuera, 5 antiadherente en la rosca,
 *  6 montar y torque, 7 borrar códigos y probar.
 */
const S1 = { x: 210, y: 228 };
const S2 = { x: 470, y: 228 };
const CONECTOR = { x: 260, y: 80 };

export default function EscenaSensorOxigeno({ paso }: PropsEscena) {
  const p = poses(paso);
  return (
    <Lienzo titulo="Animación del cambio de sensor de oxígeno">
      {/* Múltiple, tubo y catalizador */}
      <path d="M40,150 L120,150 L150,240 L40,240 Z" fill="#6d5a4a" stroke="#3f342b" strokeWidth={3} />
      <rect x={140} y={240} width={500} height={44} fill="#7a6656" stroke="#3f342b" strokeWidth={3} />
      <rect x={290} y={222} width={130} height={80} rx={30} fill="#8a7564" stroke="#3f342b" strokeWidth={3} />
      <text x={355} y={268} textAnchor="middle" fill="#efe3d6" fontSize={11} fontWeight={700} letterSpacing={1}>CATALIZADOR</text>
      {/* Gases */}
      {[0, 1, 2].map((i) => (
        <motion.circle key={i} r={5} fill="#9aa4ad" opacity={0.6} initial={{ cx: 120, cy: 262 }} animate={{ cx: 640 }} transition={{ delay: i * 0.7, duration: 2.4, repeat: Infinity, ease: 'linear' }} />
      ))}
      {/* Sensor posterior (fijo) */}
      <rect x={S2.x - 9} y={S2.y - 30} width={18} height={44} rx={4} fill="#b9c2c9" stroke="#4b555d" strokeWidth={2} />
      <path d={`M${S2.x},${S2.y - 30} C${S2.x},150 520,110 560,90`} fill="none" stroke="#2a3035" strokeWidth={4} />
      {/* Sensor anterior (el que se cambia) */}
      <motion.g {...p((s) => ({ y: s === 4 || s === 5 ? -90 : 0, x: s === 4 || s === 5 ? 60 : 0 }), { delay: 0.8 })}>
        <rect x={S1.x - 9} y={S1.y - 30} width={18} height={44} rx={4} fill={paso >= 5 ? '#d7dde2' : '#9aa4ad'} stroke="#4b555d" strokeWidth={2} />
        <rect x={S1.x - 12} y={S1.y - 6} width={24} height={10} fill="#5f6a73" />
        {paso >= 5 && <rect x={S1.x - 9} y={S1.y + 4} width={18} height={8} fill="#c9a338" />}
        <motion.path d={`M${S1.x},${S1.y - 30} C${S1.x},140 230,100 ${CONECTOR.x},${CONECTOR.y}`} fill="none" stroke="#2a3035" strokeWidth={4} />
      </motion.g>
      <motion.rect x={CONECTOR.x - 2} y={CONECTOR.y - 10} width={26} height={20} rx={4} fill="#22282d" stroke={C.info} strokeWidth={2}
        {...p((s) => ({ x: s >= 2 && s <= 5 ? 30 : 0 }), { delay: 0.5 })} />
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return (
        <Detalle x={420} y={40} w={190} h={110} titulo="Escáner">
          <text x={18} y={44} fill={C.texto} fontSize={22} fontWeight={800}>P0133</text>
          <text x={18} y={66} fill="#9fb0bd" fontSize={11}>banco 1, sensor 1</text>
        </Detalle>
      );
    case 1:
      return (
        <>
          <Pulso x={S1.x} y={S1.y - 8} r={20} /><Pulso x={S2.x} y={S2.y - 8} r={20} color={C.info} retraso={0.4} />
          <Etiqueta x={S1.x} y={S1.y} tx={40} ty={404} texto="Sensor 1: antes del catalizador" />
          <Etiqueta x={S2.x} y={S2.y} tx={420} ty={404} texto="Sensor 2: después" color={C.info} retraso={0.9} />
        </>
      );
    case 2: return <Etiqueta x={CONECTOR.x + 30} y={CONECTOR.y} tx={40} ty={40} texto="Suelta el conector sin tirar del cable" color={C.info} />;
    case 3: return <><LlaveDado x={S1.x} y={S1.y - 8} largo={110} angulo={200} /><Etiqueta x={S1.x} y={S1.y} tx={40} ty={404} texto="Llave ranurada, escape tibio" /></>;
    case 4: return <Etiqueta x={S1.x + 60} y={S1.y - 100} tx={40} ty={40} texto="Sensor fuera" retraso={1.2} />;
    case 5: return <Etiqueta x={S1.x + 60} y={S1.y - 80} tx={40} ty={40} texto="Antiadherente solo en la rosca" color={C.acento} retraso={1.2} />;
    case 6: return <LlaveTorque x={S1.x} y={S1.y - 8} valor="torque del manual" angulo={200} />;
    case 7: return <Etiqueta x={S1.x} y={S1.y} tx={420} ty={40} texto="Borra códigos y maneja" color={C.ok} />;
    default: return null;
  }
}
