import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, Lienzo, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: culata de un motor diésel vista de lado, con 4 bujías de precalentamiento.
 * Pasos: 0 batería, 1 acceso y penetrante, 2 motor tibio, 3 medir, 4 soltar, 5 limpiar, 6 montar y torque, 7 conectar y probar.
 */
const XS = [170, 270, 370, 470];
const Y = 200;

function Bujia({ nueva = false }: { nueva?: boolean }) {
  return (
    <g>
      <rect x={-5} y={-70} width={10} height={14} rx={2} fill={C.metalClaro} />
      <rect x={-12} y={-56} width={24} height={16} fill={nueva ? C.metalClaro : C.metal} stroke={C.gomaBorde} strokeWidth={1.5} />
      <rect x={-8} y={-40} width={16} height={60} fill={nueva ? '#c9d1d8' : '#8f969c'} stroke={C.gomaBorde} strokeWidth={1.5} />
      {Array.from({ length: 5 }, (_, k) => <line key={k} x1={-8} x2={8} y1={-34 + k * 6} y2={-30 + k * 6} stroke={C.gomaBorde} strokeWidth={1} />)}
      <rect x={-4} y={20} width={8} height={34} rx={3} fill={nueva ? '#d8dee3' : '#6b5a4a'} />
    </g>
  );
}

export default function EscenaPrecalentamiento({ paso }: PropsEscena) {
  const p = poses(paso);
  const vieja = (s: number) => s <= 4;
  return (
    <Lienzo titulo="Animación del cambio de bujías de precalentamiento">
      {/* Culata y bloque */}
      <rect x={90} y={Y - 10} width={460} height={110} rx={10} fill="#4a555e" stroke="#2f383f" strokeWidth={3} />
      <rect x={90} y={Y + 100} width={460} height={110} rx={10} fill="#3a444c" stroke="#2f383f" strokeWidth={3} />
      {XS.map((x) => <rect key={x} x={x - 9} y={Y - 10} width={18} height={70} fill="#2b3238" />)}
      {/* Inyectores */}
      {XS.map((x) => <rect key={`i${x}`} x={x + 32} y={Y - 70} width={14} height={80} rx={4} fill="#5b6a76" stroke={C.gomaBorde} strokeWidth={1.5} />)}
      {/* Calor del motor tibio */}
      <motion.rect x={90} y={Y - 10} width={460} height={220} rx={10} fill="#ff7a1a" {...p((s) => ({ opacity: s === 2 ? 0.18 : 0 }))} />

      {/* Bujías viejas */}
      {XS.map((x, i) => (
        <motion.g key={x} {...p((s) => (vieja(s) ? { x, y: Y + (s === 4 && i === 0 ? -90 : 0), opacity: 1 } : { x, y: Y - 140, opacity: 0 }), { delay: paso === 4 ? 0.8 + i * 0.25 : 0 })}>
          <Bujia />
        </motion.g>
      ))}
      {/* Bujías nuevas */}
      {XS.map((x, i) => (
        <motion.g key={`n${x}`} {...p((s) => (s >= 6 ? { x, y: Y, opacity: 1 } : { x, y: Y - 140, opacity: 0 }), { delay: paso === 6 ? 0.3 + i * 0.25 : 0 })}>
          <Bujia nueva />
        </motion.g>
      ))}
      {/* Barra de conexión */}
      <motion.g {...p((s) => (s <= 2 || s >= 7 ? { opacity: 1, y: 0 } : { opacity: 0, y: -40 }), { delay: paso === 7 ? 1.4 : 0.2 })}>
        <rect x={150} y={Y - 78} width={340} height={8} rx={3} fill="#c9a338" />
        <path d={`M490,${Y - 74} C540,${Y - 74} 560,${Y - 120} 600,${Y - 130}`} stroke="#222" strokeWidth={5} fill="none" />
      </motion.g>
      {/* Batería */}
      <g transform="translate(560 40)">
        <rect width={64} height={44} rx={5} fill="#2e3439" stroke="#4d565d" strokeWidth={2} />
        <motion.circle cx={48} cy={-4} r={7} {...p((s) => ({ fill: s >= 7 ? C.ok : C.peligro }))} />
        <text x={8} y={28} fill={C.texto} fontSize={11} fontWeight={700}>12 V</text>
      </g>
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return <Etiqueta x={604} y={36} tx={360} ty={40} texto="Desconecta el negativo" color={C.peligro} />;
    case 1:
      return (
        <>
          {XS.map((x, i) => (
            <motion.circle key={x} cx={x} cy={Y - 50} r={4} fill={C.info} initial={{ opacity: 0, y: -20 }} animate={{ opacity: [0, 1, 0], y: 10 }} transition={{ delay: 0.3 + i * 0.2, duration: 1.2, repeat: Infinity }} />
          ))}
          <Etiqueta x={170} y={Y - 50} tx={40} ty={40} texto="Penetrante y espera 30 minutos" color={C.info} />
        </>
      );
    case 2:
      return <Etiqueta x={320} y={Y + 60} tx={40} ty={40} texto="Motor a temperatura normal" />;
    case 3:
      return (
        <Detalle x={360} y={280} w={260} h={140} titulo="Multímetro en ohmios">
          <rect x={14} y={10} width={90} height={84} rx={10} fill="#e6c34a" />
          <rect x={24} y={20} width={70} height={30} rx={4} fill="#1d2328" />
          <motion.text x={30} y={42} fill={C.ok} fontSize={16} fontWeight={800} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>0,8 Ω</motion.text>
          <text x={116} y={30} fill={C.ok} fontSize={11} fontWeight={700}>Pocos ohmios: sana</text>
          <text x={116} y={56} fill={C.peligro} fontSize={11} fontWeight={700}>Infinito (OL): cortada</text>
        </Detalle>
      );
    case 4:
      return (
        <>
          <LlaveTorque x={170} y={Y - 140} valor="máx. de soltado" angulo={-10} />
          <Etiqueta x={170} y={Y - 90} tx={360} ty={40} texto="Si no cede, no la fuerces" color={C.peligro} retraso={1.6} />
        </>
      );
    case 5:
      return (
        <>
          {XS.map((x, i) => <Pulso key={x} x={x} y={Y + 30} r={12} color={C.info} retraso={i * 0.2} />)}
          <Etiqueta x={270} y={Y + 30} tx={360} ty={40} texto="Limpia carbón y revisa la punta" color={C.info} />
        </>
      );
    case 6:
      return (
        <>
          <LlaveTorque x={470} y={Y - 70} valor="M10: 10 a 15 N·m" angulo={-160} retraso={1.4} />
          <Etiqueta x={170} y={Y - 60} tx={40} ty={40} texto="Primero a mano, sin herramienta" color={C.ok} />
        </>
      );
    case 7:
      return (
        <Detalle x={40} y={300} w={260} h={110} titulo="Tablero al dar contacto">
          <motion.g initial={{ opacity: 1 }} animate={{ opacity: [1, 1, 0] }} transition={{ delay: 0.6, duration: 2.4, repeat: Infinity }}>
            <path d="M30,40 q8,-16 16,0 t16,0 t16,0" stroke="#ffc93d" strokeWidth={4} fill="none" />
          </motion.g>
          <text x={110} y={46} fill={C.texto} fontSize={12}>Enciende y se apaga</text>
        </Detalle>
      );
    default:
      return null;
  }
}
