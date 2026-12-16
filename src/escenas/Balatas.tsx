import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: freno de tambor trasero visto de frente (sin tambor se ve el mecanismo).
 * Pasos: 0 rueda, 1 tambor, 2 limpiar y revisar cilindro, 3 resortes, 4 retenes y balatas,
 * 5 medir tambor, 6 preparar nuevas, 7 montar balatas, 8 ajustador y resortes, 9 tambor, 10 rueda y ajuste.
 */
const CX = 300;
const CY = 230;
const rad = (g: number) => (g * Math.PI) / 180;
const arco = (r: number, a0: number, a1: number) => {
  const p0 = [CX + r * Math.cos(rad(a0)), CY + r * Math.sin(rad(a0))];
  const p1 = [CX + r * Math.cos(rad(a1)), CY + r * Math.sin(rad(a1))];
  return `M${p0[0]},${p0[1]} A${r},${r} 0 0 1 ${p1[0]},${p1[1]}`;
};

function Balata({ lado, nueva = false }: { lado: 'izq' | 'der'; nueva?: boolean }) {
  const [a0, a1] = lado === 'izq' ? [105, 250] : [-70, 75];
  return (
    <g>
      <path d={arco(98, a0, a1)} stroke={C.metalOsc} strokeWidth={10} fill="none" />
      <path d={arco(114, a0 + 6, a1 - 6)} stroke={nueva ? '#7a5a3e' : '#5b4636'} strokeWidth={nueva ? 20 : 10} fill="none" />
      {nueva && <path d={arco(124, a0 + 6, a1 - 6)} stroke={C.ok} strokeWidth={1.5} fill="none" />}
      <circle cx={CX + (lado === 'izq' ? -98 : 98)} cy={CY} r={7} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />
    </g>
  );
}

const resorteArriba = `M${CX - 70},${CY - 70} ${Array.from({ length: 9 }, (_, k) => `L${CX - 56 + k * 14},${CY - 84 + (k % 2) * 10}`).join(' ')} L${CX + 70},${CY - 70}`;
const resorteAbajo = `M${CX - 70},${CY + 80} ${Array.from({ length: 9 }, (_, k) => `L${CX - 56 + k * 14},${CY + 92 + (k % 2) * 10}`).join(' ')} L${CX + 70},${CY + 80}`;

export default function EscenaBalatas({ paso }: PropsEscena) {
  const p = poses(paso);
  const viejas = (s: number) => s <= 3;
  const nuevas = (s: number) => s >= 7;
  const resortes = (s: number) => s <= 2 || s >= 8;
  const fuera = { opacity: 0, x: 0, y: -40 };

  return (
    <Lienzo titulo="Animación del cambio de balatas de tambor">
      {/* Plato porta freno */}
      <circle cx={CX} cy={CY} r={150} fill="#3c464e" stroke="#2b3238" strokeWidth={4} />
      <circle cx={CX} cy={CY} r={44} fill="#2b3238" />
      {[0, 1, 2, 3].map((k) => <circle key={k} cx={CX + 26 * Math.cos(rad(45 + k * 90))} cy={CY + 26 * Math.sin(rad(45 + k * 90))} r={5} fill={C.metalClaro} />)}
      {/* Grasa en puntos de apoyo */}
      <motion.g {...p((s) => ({ opacity: s >= 6 ? 1 : 0 }), { delay: paso === 6 ? 1.2 : 0 })}>
        {[-1, 1].flatMap((sx) => [-60, 0, 60].map((dy) => <circle key={`${sx}${dy}`} cx={CX + sx * 112} cy={CY + dy} r={5} fill="#e6c34a" />))}
      </motion.g>
      {/* Cilindro de rueda y anclaje */}
      <rect x={CX - 40} y={CY - 128} width={80} height={24} rx={6} fill="#8d98a2" stroke={C.gomaBorde} strokeWidth={2} />
      <rect x={CX - 26} y={CY + 108} width={52} height={20} rx={4} fill={C.metalOsc} />

      {/* Balatas viejas y nuevas */}
      <motion.g {...p((s) => (viejas(s) ? { opacity: 1, x: 0 } : { opacity: 0, x: -160 }), { delay: paso === 4 ? 1.2 : 0.2 })}><Balata lado="izq" /></motion.g>
      <motion.g {...p((s) => (viejas(s) ? { opacity: 1, x: 0 } : { opacity: 0, x: 160 }), { delay: paso === 4 ? 1.4 : 0.2 })}><Balata lado="der" /></motion.g>
      <motion.g {...p((s) => (nuevas(s) ? { opacity: 1, x: 0 } : s === 6 ? { opacity: 1, x: -200 } : { opacity: 0, x: -200 }), { delay: 0.4 })}><Balata lado="izq" nueva /></motion.g>
      <motion.g {...p((s) => (nuevas(s) ? { opacity: 1, x: 0 } : s === 6 ? { opacity: 1, x: 200 } : { opacity: 0, x: 200 }), { delay: 0.6 })}><Balata lado="der" nueva /></motion.g>

      {/* Resortes y ajustador */}
      <motion.g {...p((s) => (resortes(s) ? { opacity: 1, y: 0 } : fuera), { delay: paso === 3 || paso === 8 ? 0.6 : 0.2 })}>
        <path d={resorteArriba} stroke={C.info} strokeWidth={4} fill="none" />
        <path d={resorteAbajo} stroke={C.info} strokeWidth={4} fill="none" />
        <rect x={CX - 76} y={CY + 50} width={152} height={12} rx={5} fill="#c9b26b" stroke={C.gomaBorde} strokeWidth={1.5} />
        <circle cx={CX + 10} cy={CY + 56} r={10} fill="#b39a52" stroke={C.gomaBorde} strokeWidth={1.5} />
      </motion.g>

      {/* Tambor */}
      <motion.g {...p((s) => (s === 0 || s >= 9 ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: 280, scale: 1.1 }), { delay: paso === 1 ? 0.4 : paso === 9 ? 0.3 : 0, duration: 1.4 })}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <circle cx={CX} cy={CY} r={142} fill="#5d6870" stroke="#454f57" strokeWidth={6} />
        <circle cx={CX} cy={CY} r={60} fill="#4a555e" />
        {[0, 1, 2, 3].map((k) => <circle key={k} cx={CX + 26 * Math.cos(rad(45 + k * 90))} cy={CY + 26 * Math.sin(rad(45 + k * 90))} r={8} fill="#2b3238" />)}
        <text x={CX} y={CY + 110} textAnchor="middle" fill="#3a434a" fontSize={11} fontWeight={800}>MAX DIA 201</text>
      </motion.g>

      {/* Rueda */}
      <motion.g {...p((s) => (s === 10 ? { opacity: 1, x: 0 } : { opacity: 0, x: -380 }), { delay: 0.2, duration: 1.2 })}>
        <circle cx={CX} cy={CY} r={172} fill={C.goma} stroke={C.gomaBorde} strokeWidth={5} />
        <circle cx={CX} cy={CY} r={118} fill="url(#metal)" />
        {[0, 1, 2, 3].map((k) => <circle key={k} cx={CX + 26 * Math.cos(rad(45 + k * 90))} cy={CY + 26 * Math.sin(rad(45 + k * 90))} r={10} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />)}
      </motion.g>
      {paso === 0 && (
        <motion.g initial={{ opacity: 1, x: 0 }} animate={{ opacity: 0, x: -380 }} transition={{ delay: 1, duration: 1.2 }}>
          <circle cx={CX} cy={CY} r={172} fill={C.goma} stroke={C.gomaBorde} strokeWidth={5} />
          <circle cx={CX} cy={CY} r={118} fill="url(#metal)" />
        </motion.g>
      )}

      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return <Etiqueta x={CX} y={CY} tx={110} ty={40} texto="Freno de mano abajo antes de sacar el tambor" color={C.peligro} retraso={2.2} />;
    case 1:
      return <Etiqueta x={CX + 140} y={CY} tx={560} ty={40} texto="Golpes suaves con mazo de goma" retraso={1.2} />;
    case 2:
      return (
        <g>
          <Pulso x={CX} y={CY - 116} r={30} color={C.peligro} />
          <Etiqueta x={CX} y={CY - 116} tx={560} ty={40} texto="¿Humedad en el cilindro? Cámbialo" color={C.peligro} retraso={0.6} />
          <motion.rect x={0} y={0} width={640} height={440} fill="#fff" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.6, 0] }} transition={{ delay: 1.8, duration: 0.4 }} />
          <Etiqueta x={CX + 70} y={CY + 56} tx={560} ty={420} texto="Saca fotos antes de desarmar" retraso={2} />
        </g>
      );
    case 3:
      return <Etiqueta x={CX} y={CY - 76} tx={110} ty={40} texto="Alicate de resortes y lentes" retraso={0.4} />;
    case 4:
      return (
        <g>
          <Pulso x={CX - 98} y={CY} r={14} />
          <Pulso x={CX + 98} y={CY} r={14} retraso={0.4} />
          <Etiqueta x={CX - 98} y={CY} tx={110} ty={40} texto="Presiona la copa y gira 90°" retraso={0.5} />
        </g>
      );
    case 5:
      return (
        <Detalle x={380} y={30} w={240} h={150} titulo="Mide el tambor" retraso={0.3}>
          <circle cx={90} cy={60} r={50} fill="none" stroke="#5d6870" strokeWidth={10} />
          <motion.line x1={40} y1={60} x2={140} y2={60} stroke={C.acento} strokeWidth={3} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.8, duration: 0.8 }} />
          <text x={160} y={50} fill={C.texto} fontSize={11}>Compara con</text>
          <text x={160} y={66} fill={C.acento} fontSize={12} fontWeight={800}>MAX DIA</text>
        </Detalle>
      );
    case 6:
      return <Etiqueta x={CX - 112} y={CY - 60} tx={110} ty={40} texto="Grasa solo en los puntos de apoyo" color="#e6c34a" retraso={1.4} />;
    case 7:
      return <Etiqueta x={CX + 98} y={CY} tx={560} ty={40} texto="Cable del freno de mano conectado" color={C.ok} retraso={1.4} />;
    case 8:
      return <Etiqueta x={CX + 10} y={CY + 56} tx={560} ty={420} texto="Ajustador casi cerrado, igual que tu foto" retraso={1.2} />;
    case 9:
      return <Etiqueta x={CX} y={CY} tx={560} ty={40} texto="Debe rozar apenas al girarlo" color={C.ok} retraso={1.8} />;
    case 10:
      return (
        <Detalle x={420} y={30} w={200} h={150} titulo="Freno de mano x10" retraso={1.4}>
          <motion.g initial={{ rotate: 0 }} animate={{ rotate: [0, -30, 0] }} transition={{ delay: 1.8, duration: 0.8, repeat: Infinity }}
            style={{ transformBox: 'view-box', transformOrigin: '60px 90px' }}>
            <rect x={56} y={20} width={14} height={74} rx={6} fill={C.metal} />
            <rect x={50} y={14} width={26} height={20} rx={6} fill={C.goma} />
          </motion.g>
          <text x={100} y={60} fill={C.texto} fontSize={11}>Acerca las</text>
          <text x={100} y={76} fill={C.texto} fontSize={11}>balatas solas</text>
        </Detalle>
      );
    default:
      return null;
  }
}
