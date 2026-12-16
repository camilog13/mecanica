import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: caja del filtro de aire vista de frente.
 * Pasos: 0 ubicar, 1 soltar seguros, 2 levantar tapa, 3 sacar filtro, 4 limpiar,
 * 5 filtro nuevo, 6 cerrar, 7 revisar.
 */
const BOX = { x: 170, y: 230, w: 300, h: 120 };
const CLIPS = [BOX.x + 10, BOX.x + BOX.w - 10];

export default function EscenaFiltroAire({ paso }: PropsEscena) {
  const p = poses(paso);
  const tapaArriba = (s: number) => s >= 2 && s <= 5;
  const clipsAbiertos = (s: number) => s >= 1 && s <= 5;

  return (
    <Lienzo titulo="Animación del cambio de filtro de aire">
      {/* Motor al fondo */}
      <rect x={470} y={150} width={140} height={200} rx={16} fill="#2c353c" stroke="#3c464e" strokeWidth={2} />
      <text x={540} y={260} textAnchor="middle" fill="#56636e" fontSize={12} letterSpacing={3}>MOTOR</text>

      {/* Base de la caja */}
      <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={12} fill="#1f2529" stroke="#3c464e" strokeWidth={3} />
      <rect x={BOX.x - 60} y={BOX.y + 70} width={64} height={30} rx={8} fill="#1f2529" stroke="#3c464e" strokeWidth={3} />
      <text x={BOX.x + BOX.w / 2} y={BOX.y + BOX.h - 14} textAnchor="middle" fill="#56636e" fontSize={11} letterSpacing={2}>ENTRADA DE AIRE (LADO SUCIO)</text>
      {/* Polvo en el fondo */}
      <motion.g {...p((s) => ({ opacity: s <= 3 ? 1 : 0 }), { delay: paso === 4 ? 1 : 0, duration: 1.2 })}>
        {Array.from({ length: 14 }, (_, k) => <circle key={k} cx={BOX.x + 30 + k * 18} cy={BOX.y + 80 + (k % 3) * 6} r={3 + (k % 2)} fill="#8a6f4a" />)}
        <path d={`M${BOX.x + 60},${BOX.y + 88} q10,-14 20,0 q10,-14 20,0`} stroke="#5d7d3a" strokeWidth={4} fill="none" />
      </motion.g>

      {/* Filtro viejo */}
      <motion.g {...p((s) => (s <= 2 ? { y: 0, opacity: 1 } : { y: -260, x: -60, opacity: 0 }), { delay: 0.4, duration: 1.4 })}>
        <Filtro sucio />
      </motion.g>
      {/* Filtro nuevo */}
      <motion.g {...p((s) => (s >= 5 ? { y: 0, opacity: 1 } : { y: -260, x: 60, opacity: 0 }), { delay: 0.4, duration: 1.4 })}>
        <Filtro />
      </motion.g>

      {/* Tapa con ducto */}
      <motion.g {...p((s) => (tapaArriba(s) ? { y: -120, rotate: -6 } : { y: 0, rotate: 0 }), { delay: paso === 2 ? 0.4 : paso === 6 ? 0.2 : 0, duration: 1.2 })}
        style={{ transformBox: 'fill-box', transformOrigin: '100% 100%' }}>
        <rect x={BOX.x - 6} y={BOX.y - 52} width={BOX.w + 12} height={56} rx={12} fill="#2a3237" stroke="#4a565f" strokeWidth={3} />
        <path d={`M${BOX.x + BOX.w + 6},${BOX.y - 34} C${BOX.x + BOX.w + 40},${BOX.y - 40} ${BOX.x + BOX.w + 40},${BOX.y - 80} 500,${BOX.y - 80}`} stroke="#2a3237" strokeWidth={34} fill="none" />
        <text x={BOX.x + BOX.w / 2} y={BOX.y - 20} textAnchor="middle" fill="#6d7a85" fontSize={12} fontWeight={800} letterSpacing={2}>TAPA</text>
      </motion.g>

      {/* Broches */}
      {CLIPS.map((cx, k) => (
        <motion.g key={k} {...p((s) => ({ rotate: clipsAbiertos(s) ? (k === 0 ? -70 : 70) : 0 }), { delay: (paso === 1 || paso === 6) ? 0.3 + k * 0.4 : 0, duration: 0.5 })}
          style={{ transformBox: 'view-box', transformOrigin: `${cx}px ${BOX.y + 22}px` }}>
          <rect x={cx - 6} y={BOX.y - 22} width={12} height={46} rx={4} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />
        </motion.g>
      ))}

      <Capa paso={paso} />
    </Lienzo>
  );
}

function Filtro({ sucio = false }: { sucio?: boolean }) {
  return (
    <g>
      <rect x={BOX.x + 14} y={BOX.y - 4} width={BOX.w - 28} height={12} rx={4} fill={sucio ? '#3a3a3a' : '#e64a19'} />
      <rect x={BOX.x + 22} y={BOX.y + 8} width={BOX.w - 44} height={40} fill={sucio ? '#7d6a4e' : '#f3eedc'} />
      {Array.from({ length: 22 }, (_, k) => (
        <path key={k} d={`M${BOX.x + 26 + k * 11.5},${BOX.y + 8} l5,40`} stroke={sucio ? '#5b4b35' : '#d6cfb5'} strokeWidth={2} />
      ))}
    </g>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return (
        <g>
          <Pulso x={BOX.x + BOX.w / 2} y={BOX.y + 40} r={40} />
          <Etiqueta x={BOX.x + BOX.w / 2} y={BOX.y + 40} tx={110} ty={60} texto="Caja del filtro de aire" retraso={0.6} />
        </g>
      );
    case 1:
      return <Etiqueta x={CLIPS[0]} y={BOX.y} tx={110} ty={60} texto="Abre los broches" retraso={0.6} />;
    case 2:
      return <Etiqueta x={BOX.x + 80} y={BOX.y - 140} tx={110} ty={60} texto="Levanta lo justo" retraso={1.4} />;
    case 3:
      return (
        <Detalle x={420} y={40} w={200} h={120} titulo="A contraluz" retraso={1.6}>
          <rect x={20} y={10} width={70} height={60} fill="#7d6a4e" />
          <text x={55} y={88} textAnchor="middle" fill={C.peligro} fontSize={11} fontWeight={700}>Tapado</text>
          <rect x={110} y={10} width={70} height={60} fill="#f3eedc" />
          <text x={145} y={88} textAnchor="middle" fill={C.ok} fontSize={11} fontWeight={700}>Nuevo</text>
        </Detalle>
      );
    case 4:
      return (
        <g>
          <motion.g initial={{ x: -60 }} animate={{ x: [-60, 80, -60] }} transition={{ duration: 1.4, repeat: Infinity }}>
            <rect x={BOX.x + 100} y={BOX.y + 30} width={60} height={20} rx={6} fill={C.info} />
            <rect x={BOX.x + 120} y={BOX.y - 60} width={18} height={92} rx={6} fill="#2a5d80" />
          </motion.g>
          <Etiqueta x={BOX.x + 120} y={BOX.y + 90} tx={110} ty={420} texto="Limpia solo el lado sucio" retraso={0.8} />
        </g>
      );
    case 5:
      return <Etiqueta x={BOX.x + 20} y={BOX.y} tx={110} ty={60} texto="Borde de goma bien asentado" color={C.ok} retraso={1.8} />;
    case 6:
      return <Etiqueta x={CLIPS[1]} y={BOX.y} tx={560} ty={420} texto="Tapa pareja y broches cerrados" color={C.ok} retraso={1.6} />;
    case 7:
      return (
        <Detalle x={40} y={40} w={220} h={110} titulo="Registro" retraso={0.2}>
          <text x={110} y={36} textAnchor="middle" fill={C.acento} fontSize={22} fontWeight={800}>km actual</text>
          <text x={110} y={62} textAnchor="middle" fill={C.texto} fontSize={11}>Sin silbidos con el motor en marcha</text>
        </Detalle>
      );
    default:
      return null;
  }
}
