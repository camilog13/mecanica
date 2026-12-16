import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: tablero del lado del copiloto, con la guantera y la caja del filtro detrás.
 * Pasos: 0 abrir guantera, 1 soltar topes, 2 tapa, 3 filtro viejo, 4 limpiar,
 * 5 filtro nuevo con flecha, 6 cerrar, 7 probar.
 */
const G = { x: 180, y: 200, w: 280, h: 120 };
const SLOT = { x: 220, y: 248, w: 200, h: 30 };

export default function EscenaFiltroPolen({ paso }: PropsEscena) {
  const p = poses(paso);
  const puerta = (s: number) =>
    s === 0 ? { y: 0, scaleY: 1, opacity: 1 } : s >= 1 && s <= 5 ? { y: 170, scaleY: 0.35, opacity: 1 } : { y: 0, scaleY: 1, opacity: 1 };
  const tapaPuesta = (s: number) => s <= 1 || s >= 6;

  return (
    <Lienzo titulo="Animación del cambio de filtro de polen">
      {/* Tablero */}
      <path d="M40,70 Q320,30 600,70 L600,200 L40,200 Z" fill="#2a3138" stroke="#3c464e" strokeWidth={3} />
      <rect x={430} y={100} width={120} height={36} rx={8} fill="#1b2126" />
      {[0, 1, 2, 3, 4].map((k) => <line key={k} x1={440} y1={108 + k * 6} x2={540} y2={108 + k * 6} stroke="#3c464e" strokeWidth={2} />)}
      {/* Hueco detrás de la guantera */}
      <rect x={G.x} y={G.y} width={G.w} height={G.h} fill="#11161a" />
      <rect x={SLOT.x - 16} y={SLOT.y - 24} width={SLOT.w + 32} height={SLOT.h + 50} rx={8} fill="#39434b" />
      <text x={SLOT.x + SLOT.w / 2} y={SLOT.y - 8} textAnchor="middle" fill="#6d7a85" fontSize={10} letterSpacing={2}>CAJA DEL VENTILADOR</text>

      {/* Filtro viejo */}
      <motion.g {...p((s) => (s <= 2 ? { y: 0, scale: 1, opacity: 1 } : { y: 160, scale: 1.3, opacity: 0 }), { delay: 0.4, duration: 1.4 })}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <FiltroBorde sucio />
      </motion.g>
      {/* Filtro nuevo */}
      <motion.g {...p((s) => (s >= 5 ? { y: 0, scale: 1, opacity: 1 } : { y: 160, scale: 1.3, opacity: 0 }), { delay: 0.4, duration: 1.4 })}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <FiltroBorde />
      </motion.g>

      {/* Tapa del filtro */}
      <motion.g {...p((s) => (tapaPuesta(s) ? { x: 0, opacity: 1 } : { x: 230, opacity: 0 }), { delay: paso === 2 ? 0.6 : 0.2 })}>
        <rect x={SLOT.x - 6} y={SLOT.y - 4} width={SLOT.w + 12} height={SLOT.h + 8} rx={6} fill="#4a565f" stroke="#2b3238" strokeWidth={2} />
        <rect x={SLOT.x - 12} y={SLOT.y + 6} width={8} height={18} rx={2} fill={C.metalClaro} />
        <rect x={SLOT.x + SLOT.w + 4} y={SLOT.y + 6} width={8} height={18} rx={2} fill={C.metalClaro} />
      </motion.g>

      {/* Puerta de la guantera */}
      <motion.g {...p(puerta, { delay: paso === 1 ? 0.4 : 0.2, duration: 1.2 })} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
        <rect x={G.x} y={G.y} width={G.w} height={G.h} rx={10} fill="#3a444d" stroke="#56636e" strokeWidth={3} />
        <rect x={G.x + G.w / 2 - 30} y={G.y + 14} width={60} height={14} rx={7} fill="#262d33" />
        <text x={G.x + G.w / 2} y={G.y + 74} textAnchor="middle" fill="#6d7a85" fontSize={13} fontWeight={800} letterSpacing={3}>GUANTERA</text>
      </motion.g>

      <Capa paso={paso} />
    </Lienzo>
  );
}

function FiltroBorde({ sucio = false }: { sucio?: boolean }) {
  return (
    <g>
      <rect x={SLOT.x} y={SLOT.y} width={SLOT.w} height={SLOT.h} fill={sucio ? '#6e5d45' : '#f0ece0'} stroke={sucio ? '#3a2f22' : '#b9b29a'} strokeWidth={2} />
      {Array.from({ length: 16 }, (_, k) => <line key={k} x1={SLOT.x + 6 + k * 12} y1={SLOT.y + 2} x2={SLOT.x + 6 + k * 12} y2={SLOT.y + SLOT.h - 2} stroke={sucio ? '#4e4231' : '#d8d1ba'} strokeWidth={2} />)}
      {!sucio && <text x={SLOT.x + SLOT.w / 2} y={SLOT.y + 20} textAnchor="middle" fill="#1f5f9e" fontSize={11} fontWeight={900}>AIR FLOW ↓</text>}
    </g>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return <Etiqueta x={G.x + G.w / 2} y={G.y + 60} tx={560} ty={400} texto="Vacía y abre la guantera" retraso={0.6} />;
    case 1:
      return (
        <g>
          <Pulso x={G.x} y={G.y + 40} r={16} />
          <Pulso x={G.x + G.w} y={G.y + 40} r={16} retraso={0.4} />
          <motion.path d={`M${G.x - 40},${G.y + 40} l26,0 m-8,-8 l8,8 l-8,8`} stroke={C.acento} strokeWidth={4} fill="none" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1, repeat: 2 }} />
          <motion.path d={`M${G.x + G.w + 40},${G.y + 40} l-26,0 m8,-8 l-8,8 l8,8`} stroke={C.acento} strokeWidth={4} fill="none" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1, repeat: 2 }} />
          <Etiqueta x={G.x} y={G.y + 40} tx={110} ty={60} texto="Aprieta los costados" retraso={0.8} />
        </g>
      );
    case 2:
      return <Etiqueta x={SLOT.x + SLOT.w} y={SLOT.y + 14} tx={560} ty={60} texto="Pestañas laterales" retraso={0.3} />;
    case 3:
      return <Etiqueta x={SLOT.x + SLOT.w / 2} y={SLOT.y + 80} tx={560} ty={400} texto="Tira recto hacia ti" retraso={0.8} />;
    case 4:
      return (
        <g>
          <motion.g initial={{ x: -50 }} animate={{ x: [-50, 50, -50] }} transition={{ duration: 1.2, repeat: Infinity }}>
            <rect x={SLOT.x + 70} y={SLOT.y + 40} width={60} height={18} rx={6} fill={C.info} />
            <rect x={SLOT.x + 92} y={SLOT.y + 56} width={16} height={90} rx={6} fill="#2a5d80" />
          </motion.g>
          <Etiqueta x={SLOT.x + 100} y={SLOT.y + 20} tx={110} ty={60} texto="Aspira hojas y polvo" retraso={0.6} />
        </g>
      );
    case 5:
      return (
        <g>
          <motion.path d={`M${SLOT.x + SLOT.w + 50},${SLOT.y - 30} l0,70 m-10,-12 l10,12 l10,-12`} stroke={C.ok} strokeWidth={5} fill="none"
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: [0, 1, 0], y: [-10, 10] }} transition={{ delay: 1.6, duration: 1.2, repeat: Infinity }} />
          <Etiqueta x={SLOT.x + SLOT.w / 2} y={SLOT.y + 14} tx={110} ty={60} texto="Flecha AIR FLOW hacia abajo" color={C.ok} retraso={1.8} />
        </g>
      );
    case 6:
      return <Etiqueta x={G.x + G.w / 2} y={G.y + 60} tx={560} ty={400} texto="Topes de vuelta en su lugar" color={C.ok} retraso={1.2} />;
    case 7:
      return (
        <g>
          {[0, 1, 2].map((k) => (
            <motion.path key={k} d={`M${470 + k * 30},140 q10,30 0,60`} stroke={C.info} strokeWidth={4} fill="none" strokeLinecap="round"
              initial={{ opacity: 0, y: 0 }} animate={{ opacity: [0, 1, 0], y: [0, 40] }} transition={{ delay: k * 0.2, duration: 1.2, repeat: Infinity }} />
          ))}
          <Detalle x={40} y={230} w={130} h={100} titulo="Ventilador" retraso={0.3}>
            <text x={65} y={44} textAnchor="middle" fill={C.ok} fontSize={22} fontWeight={800}>MÁX</text>
          </Detalle>
        </g>
      );
    default:
      return null;
  }
}
