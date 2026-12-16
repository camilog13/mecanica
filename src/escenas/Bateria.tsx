import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, FlechaGiro, LlaveDado, LlaveTorque, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: batería vista desde arriba, en el compartimento del motor.
 * Pasos: 0 apagar, 1 identificar, 2 soltar negativo, 3 soltar positivo, 4 sujeción,
 * 5 sacar batería, 6 limpiar, 7 instalar nueva, 8 sujeción, 9 conectar positivo,
 * 10 conectar negativo, 11 probar.
 */
const B = { x: 210, y: 170, w: 240, h: 150 };
const POS = { x: B.x + 40, y: B.y + 30 };
const NEG = { x: B.x + B.w - 40, y: B.y + 30 };

export default function EscenaBateria({ paso }: PropsEscena) {
  const p = poses(paso);
  const negOn = (s: number) => s < 2 || s >= 10;
  const posOn = (s: number) => s < 3 || s >= 9;
  const sujeta = (s: number) => s < 4 || s >= 8;
  const nueva = paso >= 6;

  return (
    <Lienzo titulo="Animación del cambio de batería">
      {/* Compartimento y bandeja */}
      <rect x={60} y={40} width={520} height={360} rx={24} fill="#20282e" stroke="#2f3a42" strokeWidth={3} />
      <rect x={B.x - 16} y={B.y - 14} width={B.w + 32} height={B.h + 28} rx={10} fill="#161c20" stroke={C.metalOsc} strokeWidth={2} />
      <text x={B.x + B.w / 2} y={B.y + B.h + 44} textAnchor="middle" fill={C.linea} fontSize={11} letterSpacing={2}>BANDEJA</text>

      {/* Batería vieja / nueva */}
      <motion.g {...p((s) => {
        if (s === 5 || s === 6) return { y: -300, opacity: 0, scale: 1.1 };
        return { y: 0, opacity: 1, scale: 1 };
      }, { delay: paso === 5 || paso === 7 ? 0.4 : 0, duration: 1.6 })} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <rect x={B.x} y={B.y} width={B.w} height={B.h} rx={10} fill={nueva ? '#1e4d7a' : '#2b2f33'} stroke={nueva ? C.info : '#555'} strokeWidth={3} />
        <rect x={B.x + 70} y={B.y + 55} width={100} height={42} rx={6} fill="#0f1215" opacity={0.6} />
        <text x={B.x + 120} y={B.y + 82} textAnchor="middle" fill={nueva ? C.info : '#888'} fontSize={15} fontWeight={800}>{nueva ? 'NUEVA 12V' : '12V'}</text>
        <Borne x={POS.x} y={POS.y} signo="+" />
        <Borne x={NEG.x} y={NEG.y} signo="-" />
      </motion.g>

      {/* Sujeción */}
      <motion.g {...p((s) => (sujeta(s) ? { x: 0, opacity: 1 } : { x: -260, opacity: 0 }), { delay: paso === 4 ? 1.2 : 0.2 })}>
        <rect x={B.x - 24} y={B.y + B.h - 44} width={B.w + 48} height={16} rx={4} fill={C.metal} stroke={C.gomaBorde} strokeWidth={2} />
        <circle cx={B.x - 12} cy={B.y + B.h - 36} r={6} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />
        <circle cx={B.x + B.w + 12} cy={B.y + B.h - 36} r={6} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />
      </motion.g>

      {/* Cable positivo */}
      <motion.g {...p((s) => (posOn(s) ? { x: 0, y: 0, rotate: 0 } : { x: -40, y: -70, rotate: -25 }), { delay: paso === 3 || paso === 9 ? 1.2 : 0.2 })}
        style={{ transformBox: 'fill-box', transformOrigin: '50% 0%' }}>
        <path d={`M${POS.x},${POS.y} C${POS.x - 10},${POS.y - 70} ${POS.x - 80},${POS.y - 90} ${POS.x - 120},${POS.y - 140}`} stroke={C.peligro} strokeWidth={14} fill="none" strokeLinecap="round" />
        <Abrazadera x={POS.x} y={POS.y} color={C.peligro} />
      </motion.g>
      {/* Cable negativo */}
      <motion.g {...p((s) => (negOn(s) ? { x: 0, y: 0, rotate: 0 } : { x: 40, y: -70, rotate: 25 }), { delay: paso === 2 || paso === 10 ? 1.2 : 0.2 })}
        style={{ transformBox: 'fill-box', transformOrigin: '50% 0%' }}>
        <path d={`M${NEG.x},${NEG.y} C${NEG.x + 10},${NEG.y - 70} ${NEG.x + 80},${NEG.y - 90} ${NEG.x + 120},${NEG.y - 140}`} stroke="#111" strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d={`M${NEG.x},${NEG.y} C${NEG.x + 10},${NEG.y - 70} ${NEG.x + 80},${NEG.y - 90} ${NEG.x + 120},${NEG.y - 140}`} stroke="#3a3f44" strokeWidth={2} fill="none" />
        <Abrazadera x={NEG.x} y={NEG.y} color="#555" />
      </motion.g>

      <Capa paso={paso} />
    </Lienzo>
  );
}

function Borne({ x, y, signo }: { x: number; y: number; signo: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={12} fill={C.metalOsc} stroke={C.gomaBorde} strokeWidth={2} />
      <text x={x + (signo === '+' ? -30 : 26)} y={y + 6} textAnchor="middle" fill={signo === '+' ? C.peligro : C.texto} fontSize={22} fontWeight={900}>{signo === '+' ? '+' : '−'}</text>
    </g>
  );
}

function Abrazadera({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={17} fill={color} stroke={C.gomaBorde} strokeWidth={2} />
      <circle cx={x} cy={y} r={8} fill={C.metal} />
      <rect x={x - 4} y={y + 14} width={8} height={10} fill={C.metalClaro} />
    </g>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return (
        <g>
          <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4, type: 'spring' }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
            <rect x={470} y={60} width={92} height={60} rx={10} fill="#11161a" stroke={C.acento} strokeWidth={2} />
            <text x={516} y={86} textAnchor="middle" fill={C.acento} fontSize={13} fontWeight={800}>MOTOR</text>
            <text x={516} y={106} textAnchor="middle" fill={C.texto} fontSize={13}>APAGADO</text>
          </motion.g>
          <Etiqueta x={330} y={245} tx={110} ty={380} texto="Ubica la batería" retraso={1.2} />
        </g>
      );
    case 1:
      return (
        <g>
          <Pulso x={POS.x} y={POS.y} color={C.peligro} r={20} />
          <Pulso x={NEG.x} y={NEG.y} color={C.texto} r={20} retraso={0.7} />
          <Etiqueta x={POS.x} y={POS.y} tx={110} ty={110} texto="Positivo (+) rojo" color={C.peligro} retraso={0.6} />
          <Etiqueta x={NEG.x} y={NEG.y} tx={540} ty={110} texto="Negativo (−)" color={C.texto} retraso={1.2} />
        </g>
      );
    case 2:
      return (
        <g>
          <LlaveDado x={NEG.x} y={NEG.y + 20} largo={110} angulo={30} />
          <FlechaGiro x={NEG.x} y={NEG.y + 20} r={28} retraso={0.5} />
          <Numero n={1} x={NEG.x + 60} y={NEG.y - 70} color={C.acento} />
          <Etiqueta x={NEG.x} y={NEG.y} tx={540} ty={400} texto="Primero el negativo" retraso={0.8} />
        </g>
      );
    case 3:
      return (
        <g>
          <LlaveDado x={POS.x} y={POS.y + 20} largo={110} angulo={150} sentido="antihorario" />
          <FlechaGiro x={POS.x} y={POS.y + 20} r={28} retraso={0.5} />
          <Numero n={2} x={POS.x - 60} y={POS.y - 70} color={C.acento} />
          <Etiqueta x={POS.x} y={POS.y} tx={110} ty={400} texto="Después el positivo" retraso={0.8} />
        </g>
      );
    case 4:
      return (
        <g>
          <Pulso x={B.x - 12} y={B.y + B.h - 36} r={12} />
          <Pulso x={B.x + B.w + 12} y={B.y + B.h - 36} r={12} retraso={0.5} />
          <Etiqueta x={B.x + B.w / 2} y={B.y + B.h - 36} tx={540} ty={400} texto="Suelta la sujeción" retraso={0.6} />
        </g>
      );
    case 5:
      return <Etiqueta x={B.x + B.w / 2} y={B.y + 40} tx={540} ty={70} texto="Levanta derecho, sin inclinar" retraso={1.8} />;
    case 6:
      return (
        <g>
          {[POS, NEG].map((t, k) => (
            <motion.g key={k} initial={{ x: -12 }} animate={{ x: [-12, 12, -12] }} transition={{ duration: 0.35, repeat: Infinity, delay: k * 0.2 }}>
              <rect x={t.x - 18} y={t.y - 100} width={36} height={14} rx={3} fill="#c28a3a" />
              <rect x={t.x - 18} y={t.y - 86} width={36} height={8} fill={C.metalClaro} />
            </motion.g>
          ))}
          {Array.from({ length: 10 }, (_, k) => (
            <motion.circle key={k} cx={B.x + 30 + k * 20} cy={B.y + 120} r={4} fill="#cfe9c7"
              initial={{ opacity: 0.9 }} animate={{ opacity: 0, y: -20 }} transition={{ delay: 0.5 + k * 0.15, duration: 1.2, repeat: Infinity, repeatDelay: 0.8 }} />
          ))}
          <Etiqueta x={B.x + B.w / 2} y={B.y + 120} tx={540} ty={400} texto="Limpia el sulfato blanco o verde" retraso={1} />
        </g>
      );
    case 7:
      return <Etiqueta x={POS.x} y={POS.y} tx={110} ty={70} texto="Positivo hacia el mismo lado" retraso={2} />;
    case 8:
      return <Etiqueta x={B.x + B.w / 2} y={B.y + B.h - 36} tx={540} ty={400} texto="Firme, sin apretar de más" retraso={1.6} />;
    case 9:
      return (
        <g>
          <Numero n={1} x={POS.x - 60} y={POS.y - 70} color={C.ok} />
          <LlaveTorque x={POS.x} y={POS.y + 20} valor="5 a 8 N·m" angulo={150} retraso={1.6} />
          <Etiqueta x={POS.x} y={POS.y} tx={110} ty={400} texto="Primero el positivo" color={C.ok} retraso={1} />
        </g>
      );
    case 10:
      return (
        <g>
          <Numero n={2} x={NEG.x + 60} y={NEG.y - 70} color={C.ok} />
          <motion.circle cx={NEG.x} cy={NEG.y} r={6} fill="#fff6a8" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: [0, 1, 0], scale: [0, 2.4, 3] }} transition={{ delay: 1.3, duration: 0.5 }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
          <Etiqueta x={NEG.x} y={NEG.y} tx={540} ty={400} texto="El negativo al final" color={C.ok} retraso={1.8} />
        </g>
      );
    case 11:
      return (
        <Detalle x={380} y={40} w={230} h={170} titulo="Multímetro" retraso={0.2}>
          <rect x={20} y={6} width={190} height={120} rx={12} fill="#e0b43a" />
          <rect x={36} y={18} width={158} height={50} rx={4} fill="#c7d8b6" />
          <motion.text x={115} y={54} textAnchor="middle" fill="#1d2a17" fontSize={30} fontWeight={800} fontFamily="monospace"
            initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ delay: 0.6, duration: 2.6, times: [0, 0.1, 0.9, 1], repeat: Infinity, repeatDelay: 2.6 }}>12.6 V</motion.text>
          <motion.text x={115} y={54} textAnchor="middle" fill="#1d2a17" fontSize={30} fontWeight={800} fontFamily="monospace"
            initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ delay: 3.2, duration: 2.6, times: [0, 0.1, 0.9, 1], repeat: Infinity, repeatDelay: 2.6 }}>14.2 V</motion.text>
          <text x={115} y={98} textAnchor="middle" fill="#3a2c06" fontSize={11} fontWeight={700}>Apagado 12,4 a 12,8 V</text>
          <text x={115} y={114} textAnchor="middle" fill="#3a2c06" fontSize={11} fontWeight={700}>En marcha 13,8 a 14,7 V</text>
        </Detalle>
      );
    default:
      return null;
  }
}

function Numero({ n, x, y, color }: { n: number; x: number; y: number; color: string }) {
  return (
    <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: 'spring' }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
      <circle cx={x} cy={y} r={18} fill={color} />
      <text x={x} y={y + 6} textAnchor="middle" fill="#111" fontSize={18} fontWeight={900}>{n}</text>
    </motion.g>
  );
}
