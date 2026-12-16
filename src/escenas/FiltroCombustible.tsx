import { motion } from 'motion/react';
import { C, Etiqueta, FlechaGiro, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: filtro de combustible diésel con separador de agua, bomba manual arriba y drenaje abajo.
 * Pasos: 0 ubicar y limpiar, 1 drenar, 2 sensor, 3 sacar filtro, 4 montar nuevo, 5 purgar con bomba manual, 6 arrancar.
 */
const X = 300;

function Filtro({ nuevo = false }: { nuevo?: boolean }) {
  return (
    <g>
      <rect x={X - 60} y={140} width={120} height={190} rx={18} fill={nuevo ? '#3d6fa8' : '#2f4f75'} stroke={C.gomaBorde} strokeWidth={3} />
      <rect x={X - 60} y={290} width={120} height={40} rx={10} fill="#6e7e8c" opacity={0.6} />
      <text x={X} y={230} textAnchor="middle" fill="#dfe9f3" fontSize={13} fontWeight={800}>FILTRO</text>
      <circle cx={X} cy={344} r={12} fill={C.metalOsc} stroke={C.gomaBorde} strokeWidth={2} />
    </g>
  );
}

export default function EscenaFiltroCombustible({ paso }: PropsEscena) {
  const p = poses(paso);
  return (
    <Lienzo titulo="Animación del cambio de filtro de combustible diésel">
      {/* Cabezal con bomba manual y cañerías */}
      <rect x={X - 80} y={100} width={160} height={44} rx={8} fill="#4b5660" stroke={C.gomaBorde} strokeWidth={2} />
      <path d={`M${X - 80},120 L80,120`} stroke="#6d7a85" strokeWidth={10} />
      <path d={`M${X + 80},120 L560,120`} stroke="#6d7a85" strokeWidth={10} />
      <text x={90} y={108} fill={C.linea} fontSize={11}>DESDE EL ESTANQUE</text>
      <text x={460} y={108} fill={C.linea} fontSize={11}>A LA BOMBA</text>
      <motion.ellipse cx={X} cy={84} rx={28} ry={18} fill="#2a2f33" stroke="#555" strokeWidth={2}
        animate={paso === 5 ? { ry: [18, 10, 18] } : { ry: 18 }} transition={{ duration: 0.7, repeat: paso === 5 ? Infinity : 0 }} />
      {/* Filtro viejo */}
      <motion.g {...p((s) => (s <= 2 ? { y: 0, opacity: 1 } : s === 3 ? { y: 90, x: 160, opacity: 1 } : { y: 90, x: 160, opacity: 0 }), { delay: paso === 3 ? 0.8 : 0 })}><Filtro /></motion.g>
      {/* Filtro nuevo */}
      <motion.g {...p((s) => (s >= 4 ? { y: 0, x: 0, opacity: 1 } : { y: 90, x: -170, opacity: 0 }), { delay: 0.4 })}><Filtro nuevo /></motion.g>
      {/* Agua y combustible drenando */}
      {paso === 1 && Array.from({ length: 6 }, (_, k) => (
        <motion.circle key={k} cx={X} r={5} fill={k < 3 ? '#7fb6e0' : '#d8c27a'} initial={{ cy: 356, opacity: 0 }} animate={{ cy: 410, opacity: [0, 1, 0] }} transition={{ delay: 0.4 + k * 0.3, duration: 0.8, repeat: Infinity }} />
      ))}
      <rect x={X - 40} y={404} width={80} height={24} rx={4} fill="#3a444c" />
      {/* Sensor de agua */}
      <motion.g {...p((s) => ({ x: s >= 2 && s <= 3 ? 80 : 0 }), { delay: 0.3 })}>
        <path d={`M${X + 12},344 C${X + 60},344 ${X + 70},380 ${X + 120},380`} stroke="#c9a338" strokeWidth={4} fill="none" />
        <rect x={X + 10} y={334} width={20} height={18} rx={3} fill="#c94a3a" stroke={C.gomaBorde} strokeWidth={1.5} />
      </motion.g>
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return <Etiqueta x={X} y={200} tx={420} ty={200} texto="Limpia todo antes de abrir" />;
    case 1:
      return <Etiqueta x={X} y={344} tx={420} ty={380} texto="Drena hasta que salga sin agua" color={C.info} />;
    case 2:
      return <Etiqueta x={X + 100} y={344} tx={420} ty={420} texto="Desconecta el sensor de agua" />;
    case 3:
      return <><FlechaGiro x={X} y={230} r={80} sentido="antihorario" /><Etiqueta x={X + 160} y={320} tx={420} ty={60} texto="Gira a la izquierda y saca" retraso={1.4} /></>;
    case 4:
      return <Etiqueta x={X - 60} y={150} tx={40} ty={60} texto="Anillos mojados con petróleo limpio" color={C.ok} retraso={1.2} />;
    case 5:
      return (
        <>
          <Pulso x={X} y={84} r={34} />
          <Etiqueta x={X} y={84} tx={40} ty={40} texto="Bombea hasta que se ponga dura" />
        </>
      );
    case 6:
      return <Etiqueta x={X} y={200} tx={420} ty={200} texto="Arranca y revisa fugas" color={C.ok} />;
    default:
      return null;
  }
}
