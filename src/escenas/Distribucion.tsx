import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, LlaveDado, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: frente del motor sin tapa de distribución. Piñón del cigüeñal abajo, dos piñones de levas arriba,
 * tensor y polea loca, y bomba de agua (versión correa). Con `cadena` se dibuja una cadena con guías.
 *  0 tapa puesta, 1 tapa fuera, 2 cigüeñal a punto muerto superior, 3 marcas alineadas, 4 herramientas de calado,
 *  5 tensor suelto, 6 correa fuera, 7 bomba de agua, 8 bomba fuera, 9 correa nueva, 10 tensar,
 *  11 dos vueltas y marcas, 12 tapa y prueba.
 */
type Polea = { x: number; y: number; r: number };
const CIG: Polea = { x: 320, y: 360, r: 34 };
const LEVA1: Polea = { x: 215, y: 104, r: 48 };
const LEVA2: Polea = { x: 425, y: 104, r: 48 };
const TENSOR: Polea = { x: 470, y: 250, r: 20 };
const LOCA: Polea = { x: 178, y: 250, r: 18 };
const BOMBA: Polea = { x: 330, y: 232, r: 28 };

/** Tangente exterior entre dos poleas recorridas en sentido horario (la correa va por fuera). */
function tangente(a: Polea, b: Polea) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
  const th = Math.atan2(dy, dx), ph = Math.acos((a.r - b.r) / L);
  const ang = th - ph;
  return [
    { x: a.x + a.r * Math.cos(ang), y: a.y + a.r * Math.sin(ang) },
    { x: b.x + b.r * Math.cos(ang), y: b.y + b.r * Math.sin(ang) },
  ];
}
function recorrido(poleas: Polea[]) {
  const t = poleas.map((p, i) => tangente(p, poleas[(i + 1) % poleas.length]));
  let d = `M${t[0][0].x.toFixed(1)},${t[0][0].y.toFixed(1)}`;
  t.forEach((seg, i) => {
    const sig = t[(i + 1) % t.length];
    const pol = poleas[(i + 1) % poleas.length];
    d += ` L${seg[1].x.toFixed(1)},${seg[1].y.toFixed(1)} A${pol.r},${pol.r} 0 0 1 ${sig[0].x.toFixed(1)},${sig[0].y.toFixed(1)}`;
  });
  return d;
}

function Pinon({ p, dientes, desde, hasta, retraso = 0, duracion = 2 }: { p: Polea; dientes: number; desde: number; hasta: number; retraso?: number; duracion?: number }) {
  return (
    <motion.g initial={{ rotate: desde }} animate={{ rotate: hasta }} transition={{ delay: retraso, duration: duracion, ease: 'easeInOut' }}
      style={{ transformOrigin: `${p.x}px ${p.y}px` }}>
      <circle cx={p.x} cy={p.y} r={p.r} fill="#7f8b95" stroke="#4b555d" strokeWidth={3} strokeDasharray={`${(2 * Math.PI * p.r) / (dientes * 2)} ${(2 * Math.PI * p.r) / (dientes * 2)}`} />
      <circle cx={p.x} cy={p.y} r={p.r * 0.35} fill="#4b555d" />
      {/* Marca de sincronización */}
      <path d={`M${p.x},${p.y - p.r + 4} l-6,12 l12,0 Z`} fill="#f3c300" />
    </motion.g>
  );
}

export default function EscenaDistribucion({ paso, cadena = false }: PropsEscena & { cadena?: boolean }) {
  const p = poses(paso);
  const ruta = cadena ? [CIG, LEVA1, LEVA2] : [CIG, LOCA, LEVA1, LEVA2, TENSOR];
  const sinCorrea = paso >= 6 && paso <= 8;
  const nueva = paso >= 9;
  // Giro: en el paso 2 el cigüeñal llega a su marca tras un cuarto de vuelta; en el 11 da dos vueltas (levas una)
  // y todo termina otra vez alineado.
  const [desdeCig, hastaCig] = paso === 2 ? [-90, 0] : paso === 11 ? [0, 720] : [0, 0];
  const dur = paso === 11 ? 4 : 1.6;
  return (
    <Lienzo titulo={cadena ? 'Animación del cambio de cadena de distribución' : 'Animación del cambio de correa de distribución'}>
      {/* Bloque y culata */}
      <path d="M110,40 L530,40 L540,170 L520,420 L120,420 L100,170 Z" fill="#3a444c" stroke="#2a3238" strokeWidth={3} />
      {/* Marcas fijas en el bloque */}
      <path d={`M${LEVA1.x},${LEVA1.y - LEVA1.r - 14} l-6,-10 l12,0 Z M${LEVA2.x},${LEVA2.y - LEVA2.r - 14} l-6,-10 l12,0 Z M${CIG.x},${CIG.y - CIG.r - 14} l-6,-10 l12,0 Z`} fill={C.metalClaro} />

      {!cadena && (
        <motion.g {...p((s) => ({ x: s === 8 ? 70 : 0, opacity: s === 8 ? 0.25 : 1 }), { delay: 0.6 })}>
          <circle cx={BOMBA.x} cy={BOMBA.y} r={BOMBA.r} fill={paso >= 9 ? '#5c8fb3' : '#6d7a85'} stroke="#4b555d" strokeWidth={3} />
          <text x={BOMBA.x} y={BOMBA.y + 4} textAnchor="middle" fill="#e4e8eb" fontSize={10} fontWeight={700}>BOMBA</text>
        </motion.g>
      )}
      {cadena && (
        <>
          <rect x={160} y={140} width={16} height={190} rx={8} fill="#c9a338" opacity={0.8} transform="rotate(-14 168 235)" />
          <rect x={460} y={140} width={16} height={190} rx={8} fill="#c9a338" opacity={0.8} transform="rotate(14 468 235)" />
        </>
      )}

      <Pinon p={LEVA1} dientes={22} desde={desdeCig / 2} hasta={hastaCig / 2} retraso={0.6} duracion={dur} />
      <Pinon p={LEVA2} dientes={22} desde={desdeCig / 2} hasta={hastaCig / 2} retraso={0.6} duracion={dur} />
      <Pinon p={CIG} dientes={12} desde={desdeCig} hasta={hastaCig} retraso={0.6} duracion={dur} />
      {!cadena && <circle cx={LOCA.x} cy={LOCA.y} r={LOCA.r} fill="#aab4bd" stroke="#4b555d" strokeWidth={3} />}
      {!cadena && (
        <motion.g {...p((s) => ({ x: s >= 5 && s <= 8 ? 18 : 0 }), { delay: 0.5 })}>
          <circle cx={TENSOR.x} cy={TENSOR.y} r={TENSOR.r} fill="#aab4bd" stroke="#4b555d" strokeWidth={3} />
          <circle cx={TENSOR.x + 4} cy={TENSOR.y} r={5} fill="#4b555d" />
        </motion.g>
      )}

      {/* Correa o cadena */}
      <motion.path d={recorrido(ruta)} fill="none"
        stroke={cadena ? (nueva ? '#d7dde2' : '#9aa4ad') : nueva ? '#2f5f86' : '#15191c'}
        strokeWidth={cadena ? 9 : 11} strokeDasharray={cadena ? '6 4' : undefined} strokeLinejoin="round"
        {...p((s) => ({ opacity: s >= 6 && s <= 8 ? 0 : 1, y: s >= 6 && s <= 8 ? -40 : 0 }), { delay: sinCorrea ? 0.9 : 0.4 })} />

      {/* Herramientas de calado */}
      <motion.g {...p((s) => ({ opacity: s >= 4 && s <= 10 ? 1 : 0 }), { delay: 0.4 })}>
        <rect x={LEVA1.x - 4} y={LEVA1.y - 8} width={LEVA2.x - LEVA1.x + 8} height={16} rx={6} fill="#f3c300" opacity={0.9} />
        <rect x={CIG.x + CIG.r - 6} y={CIG.y - 6} width={50} height={12} rx={5} fill="#f3c300" opacity={0.9} />
      </motion.g>

      {/* Tapa de distribución */}
      <motion.path d="M140,52 L500,52 L512,170 L496,410 L144,410 L128,170 Z" fill="#525d66" stroke="#2f3940" strokeWidth={3}
        {...p((s) => ({ opacity: s === 0 || s === 12 ? 0.94 : 0, x: s === 0 || s === 12 ? 0 : 160 }), { delay: 0.5 })} />
      <Capa paso={paso} cadena={cadena} />
    </Lienzo>
  );
}

function Capa({ paso, cadena }: { paso: number; cadena: boolean }) {
  const pieza = cadena ? 'cadena' : 'correa';
  switch (paso) {
    case 0: return <Etiqueta x={320} y={200} tx={40} ty={404} texto="Motor frío, batería desconectada" color={C.info} retraso={1} />;
    case 1: return <Etiqueta x={320} y={220} tx={40} ty={404} texto="Tapa fuera: no muevas nada aún" retraso={1} />;
    case 2: return <><Pulso x={CIG.x} y={CIG.y - CIG.r} r={14} retraso={2.2} /><Etiqueta x={CIG.x} y={CIG.y - CIG.r} tx={40} ty={404} texto="Gira a mano hasta la marca" retraso={2.2} /></>;
    case 3:
      return (
        <>
          {[LEVA1, LEVA2, CIG].map((q) => <Pulso key={q.x + q.y} x={q.x} y={q.y - q.r} r={14} color={C.ok} retraso={0.4} />)}
          <Etiqueta x={LEVA2.x} y={LEVA2.y - LEVA2.r} tx={470} ty={404} texto="Las tres marcas alineadas" color={C.ok} />
        </>
      );
    case 4: return <Etiqueta x={LEVA1.x + 100} y={LEVA1.y} tx={40} ty={404} texto="Herramientas de calado puestas" color={C.acento} />;
    case 5: return cadena
      ? <Etiqueta x={170} y={235} tx={40} ty={404} texto="Comprime y traba el tensor" />
      : <><LlaveDado x={TENSOR.x} y={TENSOR.y} largo={90} angulo={20} /><Etiqueta x={TENSOR.x} y={TENSOR.y} tx={470} ty={404} texto="Suelta el tensor" /></>;
    case 6: return <Etiqueta x={320} y={230} tx={40} ty={404} texto={`${pieza[0].toUpperCase()}${pieza.slice(1)} fuera: no gires los piñones`} color={C.peligro} retraso={1.2} />;
    case 7: return cadena ? <Etiqueta x={320} y={230} tx={40} ty={404} texto="Revisa piñones y guías" /> : <><Pulso x={BOMBA.x} y={BOMBA.y} r={32} /><Etiqueta x={BOMBA.x} y={BOMBA.y} tx={470} ty={404} texto="Bomba de agua" /></>;
    case 8: return cadena ? null : <Etiqueta x={BOMBA.x + 70} y={BOMBA.y} tx={470} ty={404} texto="Limpia la superficie" retraso={1.2} />;
    case 9: return <Etiqueta x={LEVA2.x} y={LEVA2.y + 40} tx={470} ty={404} texto={cadena ? 'Eslabones de color en sus marcas' : 'Desde el cigüeñal, lado tenso primero'} color={C.ok} retraso={1.2} />;
    case 10: return cadena
      ? <Etiqueta x={170} y={235} tx={40} ty={404} texto="Suelta la traba del tensor" color={C.ok} />
      : <><LlaveTorque x={TENSOR.x} y={TENSOR.y} valor="indicador en su ventana" angulo={10} /></>;
    case 11: return <Etiqueta x={CIG.x} y={CIG.y} tx={40} ty={404} texto="Dos vueltas: las marcas vuelven a calzar" color={C.ok} retraso={4.4} />;
    case 12: return <Etiqueta x={320} y={200} tx={40} ty={404} texto="Tapa, torque del cigüeñal y prueba" color={C.ok} retraso={1} />;
    default: return null;
  }
}
