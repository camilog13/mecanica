import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, Lienzo, LlaveTorque, Pivote, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: culata vista desde arriba sobre el block, con 10 pernos y su orden de apriete.
 *  0 motor frío, 1 distribución calada y accesorios fuera, 2 soltar de afuera hacia el centro,
 *  3 culata fuera, 4 limpiar y soplar agujeros, 5 planitud con regla y galga, 6 medir pernos,
 *  7 empaquetadura nueva, 8 etapa de torque en orden, 9 etapa angular con goniómetro, 10 listo.
 */
const FILAS = { arriba: 170, abajo: 270 };
const COL = [170, 245, 320, 395, 470];
// Orden típico en espiral desde el centro. Cada motor tiene su figura en el manual.
const PERNOS = [
  { x: COL[2], y: FILAS.abajo, n: 1 }, { x: COL[2], y: FILAS.arriba, n: 2 },
  { x: COL[1], y: FILAS.arriba, n: 3 }, { x: COL[3], y: FILAS.abajo, n: 4 },
  { x: COL[3], y: FILAS.arriba, n: 5 }, { x: COL[1], y: FILAS.abajo, n: 6 },
  { x: COL[0], y: FILAS.abajo, n: 7 }, { x: COL[4], y: FILAS.arriba, n: 8 },
  { x: COL[4], y: FILAS.abajo, n: 9 }, { x: COL[0], y: FILAS.arriba, n: 10 },
];
const CILINDROS = [190, 270, 370, 450];
const fuera = (s: number) => s >= 3 && s <= 7;

export default function EscenaCulata({ paso }: PropsEscena) {
  const p = poses(paso);
  return (
    <Lienzo titulo="Animación del cambio de empaquetadura de culata con apriete por etapas">
      {/* Cara del block */}
      <rect x={100} y={130} width={440} height={180} rx={10} fill="#3a444c" stroke="#2f3940" strokeWidth={3} />
      <motion.rect x={108} y={138} width={424} height={164} rx={8} {...p((s) => ({ fill: s >= 4 ? '#8e9aa4' : '#6b5a3a' }), { delay: 0.6 })} />
      {CILINDROS.map((x) => <circle key={x} cx={x} cy={220} r={34} fill="#1f262b" stroke="#58636c" strokeWidth={3} />)}
      {PERNOS.map((b) => <circle key={`h${b.n}`} cx={b.x} cy={b.y} r={6} fill="#15191c" />)}
      {[150, 490].map((x) => <circle key={x} cx={x} cy={220} r={5} fill={C.metal} />)}

      {/* Empaquetadura nueva */}
      <motion.g {...p((s) => ({ opacity: s >= 7 ? 1 : 0, y: s >= 7 ? 0 : -30 }), { delay: 0.5 })}>
        <rect x={112} y={142} width={416} height={156} rx={8} fill="none" stroke="#4f8fc0" strokeWidth={8} opacity={0.9} />
        {CILINDROS.map((x) => <circle key={x} cx={x} cy={220} r={38} fill="none" stroke="#7fb6e0" strokeWidth={5} />)}
        <text x={320} y={158} textAnchor="middle" fill="#d9ecfa" fontSize={11} fontWeight={800} letterSpacing={2}>UP</text>
      </motion.g>

      {/* Culata con pernos */}
      <motion.g {...p((s) => ({ y: fuera(s) ? -150 : 0, opacity: fuera(s) ? 0 : 1 }), { delay: 0.6 })}>
        <rect x={96} y={126} width={448} height={188} rx={12} fill="#5c6872" stroke="#2f3940" strokeWidth={3} />
        <motion.g {...p((s) => ({ opacity: s >= 1 && s <= 9 ? 0 : 1 }))}>
          <rect x={120} y={196} width={400} height={14} rx={7} fill="#47525b" />
          <rect x={120} y={230} width={400} height={14} rx={7} fill="#47525b" />
          <text x={320} y={150} textAnchor="middle" fill="#a7b3bc" fontSize={11} fontWeight={700} letterSpacing={3}>CULATA</text>
        </motion.g>
        {PERNOS.map((b) => <Perno key={b.n} x={b.x} y={b.y} paso={paso} orden={b.n} />)}
      </motion.g>

      {/* Distribución al costado */}
      <motion.g {...p((s) => ({ opacity: s >= 1 && s <= 9 ? 0.15 : 1, x: s >= 1 && s <= 9 ? -30 : 0 }), { delay: 0.3 })}>
        <rect x={40} y={140} width={50} height={160} rx={10} fill="#2b3238" stroke="#3a444c" strokeWidth={2} />
        <circle cx={65} cy={175} r={16} fill={C.metalOsc} /><circle cx={65} cy={265} r={16} fill={C.metalOsc} />
      </motion.g>

      {/* Números del orden: inverso al soltar, directo al apretar */}
      {(paso === 2 || paso === 8) && PERNOS.map((b, i) => {
        const orden = paso === 2 ? PERNOS.length - i : b.n;
        const turno = paso === 2 ? PERNOS.length - 1 - i : i;
        return (
          <motion.g key={b.n} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8 + turno * 0.28 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
            <circle cx={b.x} cy={b.y - 26} r={12} fill={paso === 8 ? C.ok : C.acento} />
            <text x={b.x} y={b.y - 22} textAnchor="middle" fill="#11161a" fontSize={12} fontWeight={800}>{orden}</text>
          </motion.g>
        );
      })}
      <Capa paso={paso} />
    </Lienzo>
  );
}

/** Perno visto desde arriba con su marca de pintura, que gira en la etapa angular. */
function Perno({ x, y, paso, orden }: { x: number; y: number; paso: number; orden: number }) {
  const giro = paso >= 10 ? 90 : 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={13} fill={C.metalClaro} stroke="#3a444c" strokeWidth={2} />
      <circle r={5} fill="#7d8992" />
      {paso >= 9 && (
        <Pivote x={0} y={0} r={13}
          initial={{ rotate: paso === 9 ? 0 : 90 }} animate={{ rotate: paso === 9 ? 90 : giro }}
          transition={{ delay: paso === 9 ? 1 + orden * 0.25 : 0, duration: 0.7, ease: 'easeInOut' }}>
          <line x1={0} y1={0} x2={0} y2={-12} stroke="#f3c300" strokeWidth={4} strokeLinecap="round" />
        </Pivote>
      )}

    </g>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0: return <Etiqueta x={320} y={220} tx={40} ty={404} texto="Motor completamente frío" color={C.info} />;
    case 1: return <Etiqueta x={65} y={220} tx={40} ty={404} texto="Distribución calada en PMS, accesorios fuera" retraso={1} />;
    case 2: return <Etiqueta x={COL[0]} y={FILAS.arriba} tx={40} ty={404} texto="Suelta de afuera hacia el centro, en 2 o 3 pasadas" />;
    case 3: return <Etiqueta x={320} y={60} tx={420} ty={40} texto="Levanta derecho, con ayuda" retraso={1} />;
    case 4: return (
      <>
        {PERNOS.slice(0, 4).map((b, i) => <Pulso key={b.n} x={b.x} y={b.y} r={14} color={C.info} retraso={0.8 + i * 0.2} />)}
        <Etiqueta x={COL[2]} y={FILAS.abajo} tx={40} ty={404} texto="Sopla cada agujero: sin aceite ni agua" color={C.info} retraso={1} />
      </>
    );
    case 5: return (
      <>
        <motion.g initial={{ rotate: 0, opacity: 0 }} animate={{ rotate: [0, 0, 22, 22, -22], opacity: 1 }}
          transition={{ duration: 4, times: [0, 0.2, 0.45, 0.7, 1], repeat: Infinity, repeatDelay: 0.6 }}
          style={{ transformBox: 'view-box', transformOrigin: '320px 220px' }}>
          <rect x={110} y={214} width={420} height={12} rx={2} fill="#f3c300" stroke="#8a6d00" strokeWidth={2} />
          <rect x={300} y={222} width={40} height={6} fill={C.metalClaro} />
        </motion.g>
        <Etiqueta x={320} y={226} tx={40} ty={404} texto="Regla en largo, ancho y cruz con galga" color={C.ok} retraso={1} />
      </>
    );
    case 6: return (
      <Detalle x={150} y={110} w={340} h={210} titulo="Medir el perno">
        <rect x={40} y={70} width={210} height={20} rx={3} fill={C.metalClaro} />
        {Array.from({ length: 14 }, (_, i) => <line key={i} x1={130 + i * 9} y1={70} x2={126 + i * 9} y2={90} stroke="#7d8992" strokeWidth={2} />)}
        <rect x={250} y={60} width={34} height={40} rx={4} fill={C.metalClaro} />
        <line x1={40} y1={125} x2={284} y2={125} stroke={C.info} strokeWidth={2} />
        <path d="M40 118v14M284 118v14" stroke={C.info} strokeWidth={2} />
        <text x={162} y={150} textAnchor="middle" fill={C.texto} fontSize={13} fontWeight={700}>Largo o diámetro dentro del límite</text>
      </Detalle>
    );
    case 7: return <Etiqueta x={320} y={150} tx={420} ty={404} texto="Empaquetadura en seco, marca hacia arriba" color={C.info} retraso={1} />;
    case 8: return <LlaveTorque x={PERNOS[0].x} y={PERNOS[0].y} valor="etapa de torque" angulo={20} retraso={0.4} />;
    case 9: return (
      <>
        <Detalle x={420} y={300} w={200} h={130} titulo="Goniómetro" retraso={0.3}>
          <circle cx={100} cy={52} r={40} fill="#1b2126" stroke={C.metal} strokeWidth={3} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * 30 * Math.PI) / 180;
            return <line key={i} x1={100 + 34 * Math.sin(a)} y1={52 - 34 * Math.cos(a)} x2={100 + 40 * Math.sin(a)} y2={52 - 40 * Math.cos(a)} stroke={C.metal} strokeWidth={2} />;
          })}
          <motion.path d="M100 52 L100 12 A40 40 0 0 1 140 52 Z" fill="#f3c300" fillOpacity={0.35}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} />
          <motion.line x1={100} y1={52} x2={100} y2={16} stroke="#f3c300" strokeWidth={4} strokeLinecap="round"
            initial={{ rotate: 0 }} animate={{ rotate: 90 }} transition={{ delay: 1, duration: 1.6, ease: 'easeInOut' }}
            style={{ transformBox: 'view-box', transformOrigin: '100px 52px' }} />
          <text x={150} y={92} fill="#f3c300" fontSize={16} fontWeight={850}>+90°</text>
        </Detalle>
        <Etiqueta x={PERNOS[0].x} y={PERNOS[0].y} tx={40} ty={404} texto="Marca de pintura: giro continuo, mismo orden" color="#f3c300" retraso={0.6} />
      </>
    );
    case 10: return <><Pulso x={320} y={220} r={30} color={C.ok} retraso={0.4} /><Etiqueta x={320} y={220} tx={40} ty={404} texto="Todas las marcas al mismo lado" color={C.ok} /></>;
    default: return null;
  }
}
