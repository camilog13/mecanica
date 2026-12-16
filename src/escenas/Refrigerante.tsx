import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, FlechaGiro, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: radiador, depósito de expansión y motor vistos de costado.
 * Pasos: 0 motor frío, 1 abrir tapa y calefacción, 2 vaciar radiador, 3 vaciar depósito,
 * 4 cerrar tapón, 5 llenar, 6 purgar, 7 revisar calefacción y temperatura,
 * 8 nivel en frío, 9 fugas y reciclaje.
 */
const RAD = { x: 80, y: 130, w: 130, h: 210 };
const TAPON = { x: RAD.x + RAD.w - 14, y: RAD.y + RAD.h + 8 };
const DEP = { x: 250, y: 70, w: 80, h: 80 };
const VERDE = '#3fd17a';

export default function EscenaRefrigerante({ paso }: PropsEscena) {
  const p = poses(paso);
  const nivelRad = (s: number) => (s <= 1 ? 1 : s <= 4 ? 0.05 : 1);
  const nivelDep = (s: number) => (s <= 2 ? 0.6 : s <= 7 ? 0.05 : 0.75);
  const tapaFuera = (s: number) => s >= 1 && s <= 7;
  const nuevo = paso >= 5;
  const color = nuevo ? VERDE : '#a7743a';

  return (
    <Lienzo titulo="Animación del cambio de refrigerante">
      <line x1={0} y1={410} x2={640} y2={410} stroke={C.linea} strokeWidth={2} />
      {/* Motor */}
      <rect x={380} y={150} width={200} height={190} rx={16} fill="#38434c" stroke="#56636e" strokeWidth={3} />
      <text x={480} y={250} textAnchor="middle" fill={C.linea} fontSize={12} letterSpacing={3}>MOTOR</text>
      {/* Mangueras */}
      <motion.path d={`M${RAD.x + RAD.w},${RAD.y + 30} C300,${RAD.y + 30} 330,170 380,175`} fill="none" strokeWidth={16} strokeLinecap="round"
        {...p((s) => ({ stroke: s === 6 || s === 7 ? '#c0392b' : '#1f2428' }), { delay: paso === 6 ? 2.5 : 0, duration: 1.5 })} />
      <path d={`M${RAD.x + RAD.w},${RAD.y + RAD.h - 30} C300,${RAD.y + RAD.h - 30} 330,320 380,315`} fill="none" stroke="#1f2428" strokeWidth={16} strokeLinecap="round" />
      <path d={`M${DEP.x + DEP.w / 2},${DEP.y + DEP.h} C${DEP.x + DEP.w / 2},${DEP.y + 110} ${RAD.x + RAD.w},${RAD.y - 10} ${RAD.x + RAD.w - 20},${RAD.y}`} fill="none" stroke="#1f2428" strokeWidth={6} />

      {/* Radiador */}
      <rect x={RAD.x} y={RAD.y} width={RAD.w} height={RAD.h} rx={8} fill="#232b31" stroke="#56636e" strokeWidth={3} />
      <clipPath id="clip-rad"><rect x={RAD.x + 4} y={RAD.y + 4} width={RAD.w - 8} height={RAD.h - 8} rx={6} /></clipPath>
      <g clipPath="url(#clip-rad)">
        <motion.rect x={RAD.x} width={RAD.w} fill={color} opacity={0.75}
          {...p((s) => ({ y: RAD.y + RAD.h - RAD.h * nivelRad(s), height: RAD.h * nivelRad(s) }), { delay: paso === 2 || paso === 5 ? 0.8 : 0, duration: paso === 2 || paso === 5 ? 3 : 0.8 })} />
        {Array.from({ length: 13 }, (_, k) => <line key={k} x1={RAD.x} y1={RAD.y + 10 + k * 16} x2={RAD.x + RAD.w} y2={RAD.y + 10 + k * 16} stroke="#0006" strokeWidth={3} />)}
      </g>
      <rect x={RAD.x + 40} y={RAD.y - 16} width={34} height={16} fill="#2a3237" />
      {/* Tapa del radiador */}
      <motion.g {...p((s) => (tapaFuera(s) ? { x: -70, y: -40, rotate: -40 } : { x: 0, y: 0, rotate: 0 }), { delay: 0.5 })} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <rect x={RAD.x + 32} y={RAD.y - 30} width={50} height={16} rx={6} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />
      </motion.g>
      {/* Tapón de vaciado */}
      <rect x={TAPON.x - 8} y={TAPON.y - 8} width={16} height={14} rx={3} fill="#e6c34a" stroke={C.gomaBorde} strokeWidth={1.5} />

      {/* Depósito de expansión */}
      <rect x={DEP.x} y={DEP.y} width={DEP.w} height={DEP.h} rx={10} fill="#e9eef2" opacity={0.25} stroke="#c7d0d6" strokeWidth={3} />
      <clipPath id="clip-dep"><rect x={DEP.x + 3} y={DEP.y + 3} width={DEP.w - 6} height={DEP.h - 6} rx={8} /></clipPath>
      <g clipPath="url(#clip-dep)">
        <motion.rect x={DEP.x} width={DEP.w} fill={color} opacity={0.85}
          {...p((s) => ({ y: DEP.y + DEP.h - DEP.h * nivelDep(s), height: DEP.h * nivelDep(s) }), { delay: 0.6, duration: 1.6 })} />
      </g>
      <line x1={DEP.x + DEP.w} y1={DEP.y + 20} x2={DEP.x + DEP.w + 10} y2={DEP.y + 20} stroke={C.texto} strokeWidth={2} />
      <text x={DEP.x + DEP.w + 14} y={DEP.y + 24} fill={C.texto} fontSize={10}>MAX</text>
      <line x1={DEP.x + DEP.w} y1={DEP.y + 58} x2={DEP.x + DEP.w + 10} y2={DEP.y + 58} stroke={C.texto} strokeWidth={2} />
      <text x={DEP.x + DEP.w + 14} y={DEP.y + 62} fill={C.texto} fontSize={10}>MIN</text>
      <rect x={DEP.x + 24} y={DEP.y - 14} width={32} height={14} rx={4} fill="#1f2428" />

      {/* Bandeja */}
      <motion.g {...p((s) => (s >= 2 && s <= 4 ? { opacity: 1, x: 0 } : { opacity: 0, x: -120 }), { delay: 0.2 })}>
        <path d={`M${TAPON.x - 60},372 L${TAPON.x + 60},372 L${TAPON.x + 50},406 L${TAPON.x - 50},406 Z`} fill="#1f2a33" stroke={C.info} strokeWidth={2.5} />
        <motion.rect x={TAPON.x - 48} width={96} fill="#a7743a" opacity={0.85}
          {...p((s) => (s >= 2 ? { y: 392, height: 12 } : { y: 404, height: 0 }), { delay: paso === 2 ? 1.4 : 0, duration: 2.4 })} />
      </motion.g>

      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return (
        <Detalle x={420} y={30} w={200} h={110} titulo="Antes de abrir" retraso={0.2}>
          <text x={100} y={36} textAnchor="middle" fill={C.info} fontSize={24} fontWeight={800}>Motor frío</text>
          <text x={100} y={60} textAnchor="middle" fill={C.peligro} fontSize={11} fontWeight={700}>Caliente = líquido hirviendo</text>
        </Detalle>
      );
    case 1:
      return (
        <g>
          <FlechaGiro x={RAD.x + 57} y={RAD.y - 22} r={26} retraso={0.2} />
          <Detalle x={420} y={30} w={200} h={110} titulo="Calefacción" retraso={1}>
            <circle cx={100} cy={40} r={30} fill="#1f2428" stroke={C.linea} strokeWidth={2} />
            <motion.line x1={100} y1={40} x2={100} y2={14} stroke={C.peligro} strokeWidth={4} strokeLinecap="round"
              initial={{ rotate: -100 }} animate={{ rotate: 100 }} transition={{ delay: 1.4, duration: 1 }} style={{ transformBox: 'view-box', transformOrigin: '100px 40px' }} />
            <text x={100} y={64} textAnchor="middle" fill={C.peligro} fontSize={10} fontWeight={700}>AL MÁXIMO</text>
          </Detalle>
        </g>
      );
    case 2:
      return (
        <g>
          <motion.path d={`M${TAPON.x},${TAPON.y + 6} L${TAPON.x},380`} stroke="#a7743a" strokeWidth={8} strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: [0, 1, 1], opacity: [0, 1, 0] }} transition={{ delay: 0.8, duration: 3.2, times: [0, 0.15, 1] }} />
          <Pulso x={TAPON.x} y={TAPON.y} />
          <Etiqueta x={TAPON.x} y={TAPON.y} tx={560} ty={400} texto="Abre el tapón de vaciado" retraso={0.4} />
        </g>
      );
    case 3:
      return <Etiqueta x={DEP.x + DEP.w / 2} y={DEP.y + 60} tx={560} ty={60} texto="Vacía el depósito y revisa mangueras" retraso={1} />;
    case 4:
      return (
        <g>
          <Pulso x={TAPON.x} y={TAPON.y} color={C.ok} />
          <Etiqueta x={TAPON.x} y={TAPON.y} tx={560} ty={400} texto="Tapón firme a mano" color={C.ok} retraso={0.4} />
        </g>
      );
    case 5:
    case 6:
      return (
        <g>
          <path d={`M${RAD.x + 22},${RAD.y - 90} L${RAD.x + 92},${RAD.y - 90} L${RAD.x + 66},${RAD.y - 30} L${RAD.x + 48},${RAD.y - 30} Z`} fill="#f0c419" opacity={0.9} />
          <motion.rect x={RAD.x + 26} width={62} fill={VERDE} opacity={0.8} initial={{ y: RAD.y - 60, height: 20 }} animate={{ y: RAD.y - 76, height: 36 }} transition={{ delay: 0.6 }} />
          {paso === 5 && (
            <motion.path d={`M${RAD.x + 140},${RAD.y - 150} Q${RAD.x + 80},${RAD.y - 140} ${RAD.x + 60},${RAD.y - 90}`} stroke={VERDE} strokeWidth={8} fill="none" strokeLinecap="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.4, duration: 0.6 }} />
          )}
          {paso === 6 && Array.from({ length: 12 }, (_, k) => (
            <motion.circle key={k} cx={RAD.x + 20 + (k % 6) * 18} cy={RAD.y + RAD.h - 10} r={4 + (k % 3)} fill="none" stroke="#e8fff1" strokeWidth={2}
              initial={{ y: 0, opacity: 0 }} animate={{ y: -RAD.h - 60, opacity: [0, 1, 1, 0] }} transition={{ delay: (k % 6) * 0.3, duration: 2.6, repeat: Infinity }} />
          ))}
          <Etiqueta x={RAD.x + 57} y={RAD.y - 80} tx={560} ty={60} texto={paso === 5 ? 'Llena lento, deja salir el aire' : 'Motor en ralentí: salen las burbujas'} color={C.ok} retraso={1.2} />
          {paso === 6 && <Etiqueta x={330} y={170} tx={560} ty={110} texto="Manguera superior caliente = termostato abierto" color={C.peligro} retraso={3} />}
        </g>
      );
    case 7:
      return (
        <Detalle x={420} y={30} w={200} h={120} titulo="Temperatura" retraso={0.3}>
          <path d="M40,70 A60,60 0 0 1 160,70" fill="none" stroke={C.linea} strokeWidth={6} />
          <path d="M140,40 A60,60 0 0 1 160,70" fill="none" stroke={C.peligro} strokeWidth={6} />
          <motion.line x1={100} y1={70} x2={100} y2={22} stroke={C.acento} strokeWidth={4} strokeLinecap="round"
            initial={{ rotate: -80 }} animate={{ rotate: 0 }} transition={{ delay: 0.8, duration: 2 }} style={{ transformBox: 'view-box', transformOrigin: '100px 70px' }} />
          <text x={100} y={88} textAnchor="middle" fill={C.ok} fontSize={11} fontWeight={700}>En la mitad: OK</text>
        </Detalle>
      );
    case 8:
      return <Etiqueta x={DEP.x + DEP.w} y={DEP.y + 20} tx={560} ty={60} texto="En frío, hasta MAX" color={C.ok} retraso={1.8} />;
    case 9:
      return (
        <Detalle x={420} y={30} w={200} h={120} titulo="Al terminar" retraso={0.2}>
          <text x={100} y={30} textAnchor="middle" fill={C.texto} fontSize={12}>Sin goteo bajo el auto</text>
          <text x={100} y={64} textAnchor="middle" fill={C.ok} fontSize={34}>♻</text>
          <text x={100} y={84} textAnchor="middle" fill={C.texto} fontSize={11}>Refrigerante usado al punto limpio</text>
        </Detalle>
      );
    default:
      return null;
  }
}
