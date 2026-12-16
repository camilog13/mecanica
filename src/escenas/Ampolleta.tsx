import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, FlechaGiro, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: parte trasera del foco delantero vista desde el vano del motor.
 * Pasos: 0 ubicar, 1 conector, 2 tapa de goma, 3 clip y ampolleta, 4 ampolleta nueva, 5 tapa, conector y prueba.
 */
const FX = 300;
const FY = 220;

function Ampolla({ nueva = false }: { nueva?: boolean }) {
  return (
    <g>
      <rect x={-22} y={-14} width={44} height={28} rx={4} fill={C.metalOsc} stroke={C.gomaBorde} strokeWidth={2} />
      <rect x={-34} y={-20} width={10} height={40} rx={2} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={1.5} />
      <path d="M-24,-10 L-70,-8 Q-92,0 -70,8 L-24,10 Z" fill={nueva ? '#e8f4ff' : '#c7cfd6'} fillOpacity={0.85} stroke={C.gomaBorde} strokeWidth={1.5} />
      <line x1={-40} y1={0} x2={-74} y2={0} stroke="#8a6d3a" strokeWidth={2} />
      <rect x={22} y={-8} width={14} height={4} fill={C.metalClaro} />
      <rect x={22} y={4} width={14} height={4} fill={C.metalClaro} />
    </g>
  );
}

export default function EscenaAmpolleta({ paso }: PropsEscena) {
  const p = poses(paso);
  const conectorPuesto = (s: number) => s === 0 || s === 5;
  const tapaPuesta = (s: number) => s <= 1 || s === 5;

  return (
    <Lienzo titulo="Animación del cambio de ampolleta del foco">
      {/* Carcasa del foco vista por detrás */}
      <path d="M90,120 Q100,80 200,80 L470,90 Q560,100 560,200 L550,330 Q540,370 460,370 L150,360 Q90,350 90,280 Z" fill="#2b343b" stroke="#3d4952" strokeWidth={3} />
      <text x={110} y={110} fill="#4a5761" fontSize={12} fontWeight={700}>FOCO, VISTA DESDE EL MOTOR</text>
      <circle cx={FX} cy={FY} r={70} fill="#1d2328" stroke="#3d4952" strokeWidth={3} />
      <circle cx={470} cy={220} r={44} fill="#1d2328" stroke="#3d4952" strokeWidth={3} />
      <text x={470} y={224} textAnchor="middle" fill="#4a5761" fontSize={11} fontWeight={700}>POSICIÓN</text>

      {/* Ampolleta vieja: sale hacia la derecha en el paso 3 */}
      <motion.g {...p((s) => (s <= 2 ? { x: FX + 40, y: FY, opacity: 1 } : s === 3 ? { x: FX + 210, y: FY + 120, opacity: 1 } : { x: FX + 210, y: FY + 120, opacity: 0 }), { delay: paso === 3 ? 1.2 : 0 })}>
        <motion.g {...p((s) => ({ opacity: s >= 1 && s <= 3 ? 1 : 0 }))}><Ampolla /></motion.g>
      </motion.g>
      {/* Ampolleta nueva */}
      <motion.g {...p((s) => (s >= 4 ? { x: FX + 40, y: FY, opacity: 1 } : { x: FX + 210, y: FY - 140, opacity: 0 }), { delay: 0.3 })}>
        <motion.g {...p((s) => ({ opacity: s === 4 ? 1 : 0 }))}><Ampolla nueva /></motion.g>
      </motion.g>

      {/* Clip de alambre */}
      <motion.path d={`M${FX - 50},${FY - 40} Q${FX + 10},${FY - 70} ${FX + 50},${FY - 30}`} fill="none" stroke={C.metalClaro} strokeWidth={4} strokeLinecap="round"
        {...p((s) => (s === 3 ? { rotate: -50, opacity: 1 } : { rotate: 0, opacity: s >= 1 && s <= 4 ? 1 : 0 }), { delay: 0.3 })}
        style={{ transformBox: 'fill-box', transformOrigin: 'left center' }} />

      {/* Tapa de goma */}
      <motion.g {...p((s) => (tapaPuesta(s) ? { x: 0, y: 0, opacity: 1, rotate: 0 } : { x: -200, y: 140, opacity: 1, rotate: -40 }), { delay: paso === 5 ? 0.2 : 0.4 })}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <circle cx={FX} cy={FY} r={66} fill="#16191c" stroke="#30373d" strokeWidth={4} />
        {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={FX + 58} y={FY - 6} width={14} height={12} rx={3} fill="#16191c" transform={`rotate(${k * 60} ${FX} ${FY})`} />)}
        <circle cx={FX} cy={FY} r={20} fill="#22272b" />
      </motion.g>

      {/* Conector con cables */}
      <motion.g {...p((s) => (conectorPuesto(s) ? { x: 0, y: 0, opacity: 1 } : { x: 60, y: -110, opacity: 1 }), { delay: paso === 1 ? 0.6 : 0.2 })}>
        <rect x={FX + 6} y={FY - 18} width={42} height={36} rx={6} fill="#2e2e2e" stroke="#555" strokeWidth={2} />
        <path d={`M${FX + 48},${FY - 8} C${FX + 120},${FY - 8} ${FX + 110},${FY + 120} ${FX + 190},${FY + 140}`} stroke="#222" strokeWidth={5} fill="none" />
        <path d={`M${FX + 48},${FY + 8} C${FX + 110},${FY + 8} ${FX + 100},${FY + 130} ${FX + 190},${FY + 150}`} stroke="#3a2b1a" strokeWidth={5} fill="none" />
      </motion.g>

      {/* Haz de luz al probar */}
      {paso === 5 && (
        <motion.circle cx={FX} cy={FY} r={96} fill="none" stroke="#ffe27a" strokeWidth={10} initial={{ opacity: 0 }} animate={{ opacity: [0, 0.8, 0.3, 0.8] }} transition={{ delay: 1.6, duration: 1.6, repeat: Infinity }} />
      )}

      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return (
        <>
          <Pulso x={FX} y={FY} r={60} />
          <Etiqueta x={FX} y={FY - 70} tx={360} ty={40} texto="Luz baja / alta: tapa grande" />
          <Etiqueta x={470} y={220} tx={470} ty={400} texto="Posición: portalámpara chico" color={C.info} retraso={1} />
        </>
      );
    case 1:
      return (
        <>
          <Pulso x={FX + 30} y={FY} r={22} />
          <Etiqueta x={FX + 30} y={FY - 18} tx={380} ty={50} texto="Aprieta la pestaña y tira del conector" />
        </>
      );
    case 2:
      return (
        <>
          <FlechaGiro x={FX} y={FY} r={84} sentido="antihorario" />
          <Etiqueta x={FX - 60} y={FY + 40} tx={120} ty={400} texto="Tapa fuera: algunas giran, otras salen a presión" retraso={1} />
        </>
      );
    case 3:
      return (
        <>
          <Pulso x={FX + 50} y={FY - 30} r={14} />
          <Etiqueta x={FX + 50} y={FY - 30} tx={420} ty={50} texto="Empuja y ladea el clip" />
          <Etiqueta x={FX + 210} y={FY + 120} tx={420} ty={400} texto="Saca la ampolleta derecho" color={C.info} retraso={1.6} />
        </>
      );
    case 4:
      return (
        <>
          <Etiqueta x={FX - 20} y={FY} tx={60} ty={40} texto="No toques el vidrio con los dedos" color={C.peligro} />
          <Detalle x={400} y={300} w={220} h={120} titulo="Respeta las pestañas">
            <circle cx={60} cy={44} r={30} fill="none" stroke={C.metalClaro} strokeWidth={3} />
            {[0, 120, 240].map((a) => <rect key={a} x={86} y={40} width={12} height={8} fill={C.acento} transform={`rotate(${a} 60 44)`} />)}
            <text x={110} y={40} fill={C.texto} fontSize={12}>Calza en</text>
            <text x={110} y={56} fill={C.texto} fontSize={12}>una sola</text>
            <text x={110} y={72} fill={C.texto} fontSize={12}>posición</text>
          </Detalle>
        </>
      );
    case 5:
      return <Etiqueta x={FX} y={FY + 96} tx={160} ty={410} texto="Prueba luz baja y alta antes de cerrar el capó" color={C.ok} retraso={1.8} />;
    default:
      return null;
  }
}
