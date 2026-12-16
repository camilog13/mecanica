import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, Lienzo, LlaveDado, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: torre McPherson delantera vista de frente, con la mangueta abajo.
 * Pasos: 0 rueda, 1 manguera, ABS y bieleta, 2 marcar y soltar pernos inferiores, 3 tuercas superiores,
 * 4 sacar torre, 5 comprimir espiral, 6 traspasar piezas, 7 montar torre, 8 rueda y torque, 9 alinear.
 */
const TX = 300;
const TOPE = 70;

function Espiral({ comprimido = false, x = TX, y = 120, alto = 150 }: { comprimido?: boolean; x?: number; y?: number; alto?: number }) {
  const h = comprimido ? alto * 0.72 : alto;
  const vueltas = 6;
  const d = Array.from({ length: vueltas * 2 + 1 }, (_, k) => `${k === 0 ? 'M' : 'L'}${x + (k % 2 === 0 ? -46 : 46)},${y + (k * h) / (vueltas * 2)}`).join(' ');
  return <path d={d} stroke="#5aa0d8" strokeWidth={8} fill="none" strokeLinecap="round" />;
}

function Torre({ nueva = false, comprimido = false }: { nueva?: boolean; comprimido?: boolean }) {
  return (
    <g>
      <rect x={TX - 60} y={100} width={120} height={18} rx={6} fill={C.metalOsc} stroke={C.gomaBorde} strokeWidth={2} />
      <rect x={TX - 6} y={TOPE + 8} width={12} height={40} fill={C.metalClaro} />
      <rect x={TX - 22} y={140} width={44} height={180} rx={6} fill={nueva ? '#d9e2e8' : '#6b7680'} stroke={C.gomaBorde} strokeWidth={2} />
      <rect x={TX - 56} y={252} width={112} height={12} rx={4} fill={C.metalOsc} />
      <Espiral comprimido={comprimido} y={118} alto={134} />
      <rect x={TX - 30} y={300} width={60} height={46} rx={6} fill="#56616a" stroke={C.gomaBorde} strokeWidth={2} />
      <circle cx={TX - 14} cy={312} r={6} fill={C.metalClaro} />
      <circle cx={TX - 14} cy={334} r={6} fill={C.metalClaro} />
    </g>
  );
}

export default function EscenaAmortiguador({ paso }: PropsEscena) {
  const p = poses(paso);
  const viejaEnAuto = (s: number) => s <= 3;
  const nuevaEnAuto = (s: number) => s >= 7;

  return (
    <Lienzo titulo="Animación del cambio de amortiguador delantero McPherson">
      {/* Torre de la carrocería */}
      <path d="M140,40 L460,40 L460,70 L360,70 L360,90 L240,90 L240,70 L140,70 Z" fill={C.carroceria} stroke={C.carroceriaBorde} strokeWidth={3} />
      {[-30, 0, 30].map((dx) => <circle key={dx} cx={TX + dx} cy={80} r={6} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={1.5} />)}

      {/* Mangueta y disco */}
      <g>
        <rect x={TX - 40} y={300} width={70} height={110} rx={10} fill="#4b5660" stroke={C.gomaBorde} strokeWidth={2} />
        <rect x={TX - 48} y={350} width={14} height={70} fill="#8e99a2" />
        <path d={`M${TX + 30},380 L${TX + 160},400`} stroke="#3e4850" strokeWidth={14} strokeLinecap="round" />
      </g>

      {/* Torre vieja: sale hacia la izquierda */}
      <motion.g {...p((s) => (viejaEnAuto(s) ? { x: 0, y: 0, opacity: 1 } : s === 4 ? { x: -190, y: 40, opacity: 1 } : { x: -190, y: 40, opacity: s === 5 ? 1 : s === 6 ? 0.35 : 0 }), { delay: paso === 4 ? 0.6 : 0, duration: 1.6 })}>
        <Torre comprimido={paso === 5} />
      </motion.g>
      {/* Torre nueva: se arma a la derecha y entra */}
      <motion.g {...p((s) => (nuevaEnAuto(s) ? { x: 0, y: 0, opacity: 1 } : s === 6 ? { x: 200, y: 40, opacity: 1 } : s === 5 ? { x: 200, y: 40, opacity: 0.55 } : { x: 200, y: 40, opacity: 0 }), { delay: paso === 7 ? 0.3 : 0.4, duration: 1.6 })}>
        <Torre nueva comprimido={paso === 6} />
      </motion.g>

      {/* Manguera de freno, sensor ABS y bieleta */}
      <motion.g {...p((s) => (s >= 1 && s <= 7 ? { opacity: 0.25 } : { opacity: 1 }), { delay: 0.6 })}>
        <path d={`M${TX + 22},200 Q${TX + 90},230 ${TX + 60},320`} stroke="#141414" strokeWidth={5} fill="none" />
        <path d={`M${TX + 22},230 Q${TX + 70},260 ${TX + 40},330`} stroke="#c9a338" strokeWidth={3} fill="none" />
        <line x1={TX - 22} y1={230} x2={TX - 120} y2={300} stroke={C.metalClaro} strokeWidth={8} strokeLinecap="round" />
      </motion.g>

      {/* Rueda */}
      <motion.g {...p((s) => (s === 0 ? { x: 260, opacity: 0 } : s >= 8 ? { x: 0, opacity: 1 } : { x: 260, opacity: 0 }), { delay: 0.2, duration: 1.2 })}>
        <rect x={TX + 50} y={250} width={70} height={180} rx={18} fill={C.goma} stroke={C.gomaBorde} strokeWidth={4} />
        <rect x={TX + 34} y={290} width={20} height={100} rx={4} fill="url(#metal)" />
      </motion.g>
      {paso === 0 && (
        <motion.g initial={{ x: 0, opacity: 1 }} animate={{ x: 260, opacity: 0 }} transition={{ delay: 0.8, duration: 1.2 }}>
          <rect x={TX + 50} y={250} width={70} height={180} rx={18} fill={C.goma} stroke={C.gomaBorde} strokeWidth={4} />
          <rect x={TX + 34} y={290} width={20} height={100} rx={4} fill="url(#metal)" />
        </motion.g>
      )}

      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return <Etiqueta x={TX + 85} y={340} tx={420} ty={140} texto="Pernos sueltos en el suelo, luego levanta" />;
    case 1:
      return (
        <>
          <Pulso x={TX + 60} y={240} r={16} />
          <Pulso x={TX - 110} y={292} r={14} color={C.info} retraso={0.4} />
          <Etiqueta x={TX + 60} y={240} tx={420} ty={180} texto="Suelta manguera y cable ABS" />
          <Etiqueta x={TX - 110} y={292} tx={40} ty={210} texto="Bieleta de estabilizadora" color={C.info} retraso={1} />
        </>
      );
    case 2:
      return (
        <>
          <motion.line x1={TX - 32} y1={302} x2={TX - 32} y2={344} stroke={C.peligro} strokeWidth={3}
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.3 }} />
          <LlaveDado x={TX - 14} y={312} largo={110} angulo={180} sentido="horario" retraso={0.8} />
          <Etiqueta x={TX - 32} y={320} tx={40} ty={410} texto="Marca la posición antes de soltar" color={C.peligro} />
        </>
      );
    case 3:
      return (
        <>
          <Detalle x={420} y={110} w={200} h={130} titulo="Dentro del capó">
            {[-40, 0, 40].map((dx, i) => (
              <motion.circle key={dx} cx={100 + dx} cy={50} r={12} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2}
                initial={{ opacity: 1 }} animate={{ opacity: 0.2 }} transition={{ delay: 0.6 + i * 0.4 }} />
            ))}
            <circle cx={100} cy={50} r={6} fill={C.peligro} />
            <text x={14} y={92} fill={C.peligro} fontSize={11} fontWeight={700}>No sueltes la tuerca central</text>
          </Detalle>
          <Etiqueta x={TX} y={80} tx={40} ty={30} texto="Sujeta la torre: va a caer" retraso={1.6} />
        </>
      );
    case 4:
      return <Etiqueta x={TX - 190} y={200} tx={40} ty={420} texto="Baja la torre entre mangueta y chasis" retraso={1.6} />;
    case 5:
      return (
        <>
          <Etiqueta x={TX - 236} y={190} tx={40} ty={30} texto="Compresor de espirales de calidad" color={C.peligro} />
          <Etiqueta x={TX + 200} y={190} tx={420} ty={80} texto="O usa un conjunto armado" color={C.ok} retraso={1.2} />
        </>
      );
    case 6:
      return <Etiqueta x={TX + 200} y={140} tx={420} ty={30} texto="Base, tope, fuelle y espiral al nuevo" retraso={1.6} />;
    case 7:
      return (
        <>
          <Pulso x={TX} y={80} r={22} />
          <Etiqueta x={TX - 32} y={320} tx={40} ty={410} texto="Alinea las marcas y aprieta" retraso={1.6} />
        </>
      );
    case 8:
      return <LlaveTorque x={TX + 85} y={340} valor="torque del manual" angulo={-30} />;
    case 9:
      return (
        <Detalle x={380} y={140} w={240} h={120} titulo="Alineación">
          <line x1={60} y1={14} x2={60} y2={80} stroke={C.metalOsc} strokeWidth={2} strokeDasharray="4 3" />
          <motion.rect x={50} y={14} width={20} height={66} rx={6} fill={C.goma} stroke={C.acento} strokeWidth={2}
            initial={{ rotate: 6 }} animate={{ rotate: 0 }} transition={{ delay: 0.8, duration: 1 }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
          <text x={96} y={40} fill={C.texto} fontSize={12}>Lleva el auto a</text>
          <text x={96} y={58} fill={C.texto} fontSize={12}>alinear después</text>
        </Detalle>
      );
    default:
      return null;
  }
}
