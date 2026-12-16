import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, FlechaGiro, LlaveDado, LlaveTorque, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: corte de la culata con una bobina tipo lápiz y su bujía.
 * Pasos: 0 motor frío y tapa, 1 soplar, 2 conector, 3 sacar bobina, 4 sacar bujía,
 * 5 revisar bujía, 6 calibrar, 7 enroscar a mano, 8 torque, 9 bobina, 10 repetir y probar.
 */
const X = 320;
const TOPE = 190; // cara superior de la culata

export default function EscenaBujias({ paso }: PropsEscena) {
  const p = poses(paso);
  const bobinaPuesta = (s: number) => s <= 2 || s >= 9;
  const fuera = { y: -260, opacity: 0 };

  return (
    <Lienzo titulo="Animación del cambio de bujías">
      {/* Cilindro y pistón */}
      <rect x={200} y={360} width={240} height={80} fill="#151b1f" stroke="#3c464e" strokeWidth={3} />
      <rect x={214} y={400} width={212} height={40} rx={4} fill="#4d5862" />
      {/* Culata en corte */}
      <path d={`M120,${TOPE} L520,${TOPE} L520,360 L440,360 Q${X + 60},330 ${X + 22},344 L${X - 22},344 Q${X - 60},330 200,360 L120,360 Z`} fill="#6b7680" stroke="#4a545d" strokeWidth={3} />
      {/* Pozo de la bujía */}
      <rect x={X - 26} y={TOPE} width={52} height={110} fill="#262d33" />
      <rect x={X - 14} y={TOPE + 110} width={28} height={36} fill="#262d33" />
      {Array.from({ length: 6 }, (_, k) => <line key={k} x1={X - 14} y1={TOPE + 114 + k * 6} x2={X - 10} y2={TOPE + 117 + k * 6} stroke="#8d98a2" strokeWidth={2} />)}
      {Array.from({ length: 6 }, (_, k) => <line key={k} x1={X + 14} y1={TOPE + 114 + k * 6} x2={X + 10} y2={TOPE + 117 + k * 6} stroke="#8d98a2" strokeWidth={2} />)}
      <text x={170} y={TOPE + 90} fill="#2b3238" fontSize={12} fontWeight={800} letterSpacing={2}>CULATA</text>

      {/* Bujía vieja */}
      <motion.g {...p((s) => (s <= 3 ? { y: 0, opacity: 1 } : fuera), { delay: paso === 4 ? 1.4 : 0.2, duration: 1.8 })}>
        <Bujia y={0} vieja />
      </motion.g>
      {/* Bujía nueva */}
      <motion.g {...p((s) => (s >= 8 ? { y: 0, opacity: 1 } : s === 7 ? { y: -6, opacity: 1 } : fuera), { delay: paso === 7 ? 0.4 : 0.6, duration: paso === 7 ? 2.2 : 0.8 })}>
        <Bujia y={0} />
      </motion.g>

      {/* Bobina lápiz */}
      <motion.g {...p((s) => (bobinaPuesta(s) ? { y: 0, opacity: 1 } : { y: -230, opacity: 0 }), { delay: paso === 3 ? 1 : 0.4, duration: 1.6 })}>
        <rect x={X - 14} y={TOPE - 40} width={28} height={180} rx={8} fill="#2a3035" stroke="#111" strokeWidth={2} />
        <rect x={X - 18} y={TOPE + 120} width={36} height={22} rx={6} fill="#8b2e2e" />
        <rect x={X - 40} y={TOPE - 70} width={80} height={36} rx={8} fill="#1f2428" stroke="#111" strokeWidth={2} />
        <rect x={X + 40} y={TOPE - 54} width={30} height={10} rx={3} fill="#1f2428" />
        <circle cx={X + 62} cy={TOPE - 49} r={6} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={1.5} />
      </motion.g>
      {/* Conector */}
      <motion.g {...p((s) => (s <= 1 || s >= 9 ? { x: 0, opacity: 1 } : { x: 70, opacity: 0.0 }), { delay: paso === 9 ? 1.6 : 0.6 })}>
        <rect x={X - 66} y={TOPE - 66} width={30} height={26} rx={4} fill="#3d6e4f" />
        <path d={`M${X - 66},${TOPE - 52} C${X - 120},${TOPE - 52} ${X - 140},${TOPE - 110} ${X - 200},${TOPE - 120}`} stroke="#222" strokeWidth={6} fill="none" />
      </motion.g>

      {/* Tapa del motor */}
      <motion.g {...p((s) => (s === 0 ? { y: 0, opacity: 1 } : { y: -120, opacity: 0 }), { delay: 1.4 })}>
        <rect x={150} y={TOPE - 110} width={340} height={40} rx={14} fill="#1d2226" stroke="#3c464e" strokeWidth={2} />
        <text x={320} y={TOPE - 85} textAnchor="middle" fill="#5e6a74" fontSize={13} fontWeight={800} letterSpacing={3}>TAPA MOTOR</text>
      </motion.g>

      <Capa paso={paso} />
    </Lienzo>
  );
}

function Bujia({ y, vieja = false }: { y: number; vieja?: boolean }) {
  const b = TOPE + 34 + y;
  return (
    <g>
      <rect x={X - 4} y={b} width={8} height={14} fill={C.metal} />
      <rect x={X - 9} y={b + 12} width={18} height={56} rx={6} fill="#f2f2ef" />
      {[0, 1, 2].map((k) => <rect key={k} x={X - 10} y={b + 20 + k * 9} width={20} height={3} fill="#d9d9d4" />)}
      <rect x={X - 14} y={b + 68} width={28} height={18} fill={vieja ? '#8d8a80' : C.metalClaro} stroke={C.gomaBorde} strokeWidth={1.5} />
      <rect x={X - 12} y={b + 86} width={24} height={4} fill={vieja ? '#7a6a4a' : '#c9b26b'} />
      <rect x={X - 10} y={b + 90} width={20} height={34} fill={vieja ? '#7d7a72' : '#c5ccd2'} />
      {Array.from({ length: 5 }, (_, k) => <line key={k} x1={X - 10} y1={b + 94 + k * 6} x2={X + 10} y2={b + 97 + k * 6} stroke="#8d98a2" strokeWidth={1.5} />)}
      <rect x={X - 2} y={b + 124} width={4} height={8} fill={vieja ? '#3a3a3a' : '#bbb'} />
      <path d={`M${X + 8},${b + 124} L${X + 8},${b + 136} L${X - 2},${b + 136}`} stroke={vieja ? '#3a3a3a' : '#bbb'} strokeWidth={3} fill="none" />
    </g>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return (
        <Detalle x={450} y={250} w={170} h={110} titulo="Motor frío" retraso={0.2}>
          <text x={85} y={40} textAnchor="middle" fill={C.info} fontSize={28} fontWeight={800}>❄ Frío</text>
          <text x={85} y={64} textAnchor="middle" fill={C.texto} fontSize={11}>al tacto, nunca caliente</text>
        </Detalle>
      );
    case 1:
      return (
        <g>
          <rect x={430} y={60} width={80} height={22} rx={6} fill={C.info} />
          <rect x={410} y={66} width={24} height={10} fill={C.metalClaro} />
          {Array.from({ length: 10 }, (_, k) => (
            <motion.circle key={k} cx={X + 30 + (k % 4) * 8} cy={TOPE - 4} r={3 + (k % 3)} fill="#9c7a4c"
              initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: [0, -140 - k * 12], y: [0, -60 - (k % 5) * 20], opacity: [1, 0] }}
              transition={{ delay: 0.5 + k * 0.08, duration: 1, repeat: Infinity, repeatDelay: 0.6 }} />
          ))}
          <Etiqueta x={X + 40} y={TOPE - 4} tx={560} ty={150} texto="Sopla la tierra antes de abrir" color={C.info} retraso={1} />
        </g>
      );
    case 2:
      return (
        <g>
          <Pulso x={X - 52} y={TOPE - 53} r={18} />
          <Etiqueta x={X - 52} y={TOPE - 53} tx={110} ty={60} texto="Aprieta la traba y tira del conector" retraso={0.4} />
        </g>
      );
    case 3:
      return (
        <g>
          <Etiqueta x={X} y={TOPE - 100} tx={560} ty={60} texto="Saca el perno y tira girando" retraso={0.3} />
          <motion.path d={`M${X + 90},${TOPE + 40} L${X + 90},${TOPE - 30} M${X + 78},${TOPE - 16} L${X + 90},${TOPE - 30} L${X + 102},${TOPE - 16}`} stroke={C.ok} strokeWidth={4} fill="none"
            initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ delay: 1, duration: 1.2, repeat: 2 }} />
        </g>
      );
    case 4:
    case 7:
    case 8: {
      const subir = paso === 4;
      return (
        <g>
          <motion.g initial={{ y: subir ? 0 : -260 }} animate={{ y: subir ? [0, 0, -260] : 0 }} transition={{ duration: subir ? 3.2 : 0.8, times: subir ? [0, 0.4, 1] : undefined, delay: subir ? 0 : 0.1 }}>
            <rect x={X - 16} y={TOPE + 60} width={32} height={50} rx={3} fill="#9aa5ae" stroke={C.gomaBorde} strokeWidth={2} />
            <rect x={X - 6} y={TOPE - 100} width={12} height={162} fill="#b8c1c8" stroke={C.gomaBorde} strokeWidth={1.5} />
          </motion.g>
          {paso !== 8 && <LlaveDado x={X} y={TOPE - 100} largo={130} angulo={0} sentido={paso === 4 ? 'antihorario' : 'horario'} retraso={0.2} />}
          {paso === 4 && <FlechaGiro x={X} y={TOPE - 100} r={36} retraso={0.5} />}
          {paso === 4 && <Etiqueta x={X + 20} y={TOPE + 80} tx={560} ty={330} texto="Antihorario, sin forzar" retraso={0.8} />}
          {paso === 7 && <Etiqueta x={X + 20} y={TOPE + 110} tx={560} ty={330} texto="Solo con los dedos al empezar" color={C.ok} retraso={1.2} />}
          {paso === 8 && <LlaveTorque x={X} y={TOPE - 100} valor="24 a 29 N·m" angulo={-4} retraso={0.8} />}
        </g>
      );
    }
    case 5:
      return (
        <Detalle x={20} y={20} w={270} h={210} titulo="Lee la punta de la bujía" retraso={0.3}>
          {[
            { c: '#b08a5a', t: 'Café claro: OK', col: C.ok },
            { c: '#1a1a1a', t: 'Negra seca: rica', col: C.acento },
            { c: '#2d2a1a', t: 'Negra y aceitosa', col: C.peligro },
            { c: '#e8e8e8', t: 'Blanca: pobre', col: C.peligro },
          ].map((it, k) => {
            const cx = 16 + (k % 2) * 130;
            const cy = 8 + Math.floor(k / 2) * 86;
            return (
              <motion.g key={k} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + k * 0.4 }}>
                <rect x={cx} y={cy} width={14} height={44} rx={3} fill="#c5ccd2" />
                <rect x={cx + 2} y={cy + 44} width={10} height={16} fill={it.c} stroke="#555" strokeWidth={0.5} />
                <text x={cx + 22} y={cy + 40} fill={it.col} fontSize={11} fontWeight={700}>{it.t}</text>
              </motion.g>
            );
          })}
        </Detalle>
      );
    case 6:
      return (
        <Detalle x={40} y={40} w={260} h={170} titulo="Calibración (separación)" retraso={0.3}>
          <rect x={90} y={20} width={20} height={60} fill="#c5ccd2" />
          <rect x={98} y={80} width={6} height={20} fill="#bbb" />
          <path d="M126,70 L126,112 L104,112" stroke="#bbb" strokeWidth={6} fill="none" />
          <motion.rect x={40} y={102} width={110} height={4} fill={C.acento} initial={{ x: -60 }} animate={{ x: 0 }} transition={{ delay: 0.8, duration: 0.8 }} />
          <text x={170} y={70} fill={C.acento} fontSize={18} fontWeight={800}>0,8 a</text>
          <text x={170} y={92} fill={C.acento} fontSize={18} fontWeight={800}>1,1 mm</text>
          <text x={20} y={134} fill={C.texto} fontSize={10}>Iridio y platino vienen calibradas</text>
        </Detalle>
      );
    case 9:
      return <Etiqueta x={X - 52} y={TOPE - 53} tx={110} ty={60} texto="Conector hasta el clic" color={C.ok} retraso={2.2} />;
    case 10:
      return (
        <Detalle x={40} y={40} w={250} h={130} titulo="Cilindro por cilindro" retraso={0.2}>
          {[0, 1, 2, 3].map((k) => (
            <motion.g key={k} initial={{ opacity: 0.25 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + k * 0.6 }}>
              <rect x={20 + k * 56} y={10} width={44} height={44} rx={8} fill="#26313a" stroke={C.ok} strokeWidth={2} />
              <text x={42 + k * 56} y={40} textAnchor="middle" fill={C.ok} fontSize={20} fontWeight={900}>✓</text>
            </motion.g>
          ))}
          <text x={20} y={80} fill={C.texto} fontSize={11}>Ralentí parejo y sin check engine</text>
        </Detalle>
      );
    default:
      return null;
  }
}
