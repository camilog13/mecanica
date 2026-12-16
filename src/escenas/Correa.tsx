import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, FlechaGiro, Lienzo, LlaveDado, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: frente del motor con poleas y correa de accesorios (serpentina).
 * Pasos: 0 foto del recorrido, 1 tensor, 2 destensar y sacar, 3 revisar poleas,
 * 4 comparar correas, 5 pasar correa nueva, 6 tensar y última polea, 7 prueba.
 */
type Polea = { id: string; x: number; y: number; r: number; nombre: string; lisa?: boolean };
const POLEAS: Polea[] = [
  { id: 'cig', x: 300, y: 340, r: 50, nombre: 'Cigüeñal' },
  { id: 'ac', x: 140, y: 300, r: 38, nombre: 'Compresor A/C' },
  { id: 'ide', x: 180, y: 150, r: 22, nombre: 'Loca', lisa: true },
  { id: 'bom', x: 320, y: 170, r: 34, nombre: 'Bomba de agua', lisa: true },
  { id: 'alt', x: 470, y: 130, r: 28, nombre: 'Alternador' },
];
const TENSOR = { x: 430, y: 260, r: 22 };

/**
 * Recorrido de la correa calculado con tangentes reales entre poleas.
 * Lado +1: la correa abraza la polea por fuera; -1: pasa por el lado interior (polea loca o bomba).
 */
const ORDEN: { x: number; y: number; r: number }[] = [
  { x: 300, y: 340, r: 50 },
  { x: 140, y: 300, r: 38 },
  { x: 180, y: 150, r: 22 },
  { x: 320, y: 170, r: -34 },
  { x: 470, y: 130, r: 28 },
  { x: TENSOR.x, y: TENSOR.y, r: TENSOR.r },
];
function tangente(a: { x: number; y: number; r: number }, b: { x: number; y: number; r: number }) {
  const dx = b.x - a.x, dy = b.y - a.y, D = Math.hypot(dx, dy);
  const ux = dx / D, uy = dy / D;
  const c = (a.r - b.r) / D, sn = Math.sqrt(Math.max(0, 1 - c * c));
  // normal hacia el exterior del lazo (sentido horario en pantalla)
  const nx = ux * c + uy * sn, ny = uy * c - ux * sn;
  return { p1: [a.x + a.r * nx, a.y + a.r * ny], p2: [b.x + b.r * nx, b.y + b.r * ny] };
}
function recorrido() {
  const n = ORDEN.length;
  const seg = ORDEN.map((a, i) => tangente(a, ORDEN[(i + 1) % n]));
  let d = `M${seg[n - 1].p2[0].toFixed(1)},${seg[n - 1].p2[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const pl = ORDEN[i];
    const entra = seg[(i + n - 1) % n].p2, sale = seg[i].p1;
    const r = Math.abs(pl.r);
    const a0 = Math.atan2(entra[1] - pl.y, entra[0] - pl.x), a1 = Math.atan2(sale[1] - pl.y, sale[0] - pl.x);
    let da = pl.r > 0 ? a1 - a0 : a0 - a1;
    while (da < 0) da += Math.PI * 2;
    d += ` A${r},${r} 0 ${da > Math.PI ? 1 : 0} ${pl.r > 0 ? 1 : 0} ${sale[0].toFixed(1)},${sale[1].toFixed(1)}`;
    d += ` L${seg[i].p2[0].toFixed(1)},${seg[i].p2[1].toFixed(1)}`;
  }
  return d;
}
const RECORRIDO = recorrido();

export default function EscenaCorrea({ paso }: PropsEscena) {
  const p = poses(paso);
  const tensorAng = (s: number) => (s === 2 || s === 3 || s === 4 || s === 5 ? -28 : s === 6 ? -10 : 0);

  return (
    <Lienzo titulo="Animación del cambio de correa de accesorios">
      {/* Bloque del motor */}
      <rect x={60} y={70} width={520} height={340} rx={30} fill="#2d363d" stroke="#3a454e" strokeWidth={3} />
      <text x={560} y={398} textAnchor="end" fill="#4a5761" fontSize={12} fontWeight={700}>FRENTE DEL MOTOR</text>

      {POLEAS.map((pl) => (
        <g key={pl.id}>
          <motion.g {...p((s) => ({ rotate: s === 7 ? 360 : 0 }), { duration: paso === 7 ? 2 : 0, repeat: paso === 7 ? Infinity : 0, ease: 'linear' })}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
            <circle cx={pl.x} cy={pl.y} r={pl.r} fill="url(#metal)" stroke={C.gomaBorde} strokeWidth={2} />
            {!pl.lisa && Array.from({ length: 6 }, (_, k) => (
              <circle key={k} cx={pl.x} cy={pl.y} r={pl.r - 4 - k * 2} fill="none" stroke={C.metalOsc} strokeWidth={0.6} />
            ))}
            <line x1={pl.x} y1={pl.y - pl.r + 6} x2={pl.x} y2={pl.y - pl.r * 0.4} stroke={C.gomaBorde} strokeWidth={3} />
            <circle cx={pl.x} cy={pl.y} r={pl.r * 0.3} fill={C.metalOsc} stroke={C.gomaBorde} strokeWidth={2} />
          </motion.g>
        </g>
      ))}

      {/* Tensor automático: brazo que gira sobre su pivote */}
      <g transform="translate(470 300)">
        <motion.g {...p((s) => ({ rotate: tensorAng(s) }), { delay: paso === 2 ? 0.8 : 0.3, duration: 1 })}>
          <line x1={0} y1={0} x2={-40} y2={-40} stroke="#55626c" strokeWidth={26} strokeLinecap="round" />
          <circle r={16} fill="#55626c" stroke={C.gomaBorde} strokeWidth={2} />
          <rect x={-6} y={-6} width={12} height={12} fill={C.gomaBorde} />
          <circle cx={TENSOR.x - 470} cy={TENSOR.y - 300} r={TENSOR.r} fill="url(#metal)" stroke={C.gomaBorde} strokeWidth={2} />
          <circle cx={TENSOR.x - 470} cy={TENSOR.y - 300} r={6} fill={C.metalOsc} />
        </motion.g>
      </g>

      {/* Correa vieja (se va) y nueva (se dibuja) */}
      <motion.path d={RECORRIDO} fill="none" stroke="#14181b" strokeWidth={9} strokeLinejoin="round"
        {...p((s) => (s <= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }), { delay: paso === 2 ? 1.6 : 0 })} />
      <motion.path d={RECORRIDO} fill="none" stroke="#3a4148" strokeWidth={9} strokeLinejoin="round" strokeDasharray="2 5"
        {...p((s) => (s <= 1 ? { opacity: 0.5 } : { opacity: 0 }))} />
      <motion.path d={RECORRIDO} fill="none" stroke="#1d2226" strokeWidth={9} strokeLinejoin="round"
        initial={{ pathLength: paso >= 6 ? 1 : 0, opacity: paso >= 5 ? 1 : 0 }}
        animate={{ pathLength: paso >= 5 ? 1 : 0, opacity: paso >= 5 ? 1 : 0 }}
        transition={{ duration: paso === 5 ? 2.6 : 0.4, ease: 'easeInOut' }} />
      {paso >= 5 && (
        <motion.path d={RECORRIDO} fill="none" stroke={C.ok} strokeWidth={1.5} strokeLinejoin="round"
          initial={{ pathLength: paso >= 6 ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: paso === 5 ? 2.6 : 0 }} />
      )}
      {paso === 7 && (
        <motion.path d={RECORRIDO} fill="none" stroke={C.acento} strokeWidth={3} strokeDasharray="10 30"
          initial={{ strokeDashoffset: 0 }} animate={{ strokeDashoffset: -400 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} />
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
          <motion.rect x={56} y={66} width={528} height={348} rx={32} fill="#fff" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.5, 0] }} transition={{ delay: 0.6, duration: 0.5 }} />
          <Etiqueta x={300} y={390} tx={420} ty={40} texto="Foto o dibujo del recorrido antes de sacar" />
          {POLEAS.map((pl, i) => <Pulso key={pl.id} x={pl.x} y={pl.y} r={pl.r + 8} retraso={0.3 + i * 0.15} />)}
        </>
      );
    case 1:
      return (
        <>
          <Pulso x={TENSOR.x} y={TENSOR.y} r={30} />
          <Pulso x={470} y={300} r={20} color={C.info} retraso={0.4} />
          <Etiqueta x={TENSOR.x} y={TENSOR.y} tx={520} ty={210} texto="Tensor" />
          <Etiqueta x={470} y={300} tx={520} ty={380} texto="Cuadrado o perno para la llave" color={C.info} retraso={0.9} />
        </>
      );
    case 2:
      return (
        <>
          <LlaveDado x={470} y={300} largo={110} angulo={30} sentido="antihorario" />
          <FlechaGiro x={470} y={300} r={40} sentido="antihorario" retraso={0.6} />
          <Etiqueta x={180} y={150} tx={40} ty={40} texto="Sácala primero de la polea lisa" retraso={1.6} />
        </>
      );
    case 3:
      return (
        <>
          {POLEAS.concat([{ id: 'ten', x: TENSOR.x - 14, y: TENSOR.y + 6, r: TENSOR.r, nombre: 'Tensor' }]).map((pl, i) => (
            <Pulso key={pl.id} x={pl.x} y={pl.y} r={pl.r + 6} color={C.info} retraso={i * 0.2} />
          ))}
          <Detalle x={380} y={330} w={240} h={96} titulo="Gira cada polea a mano">
            <text x={14} y={22} fill={C.ok} fontSize={13} fontWeight={700}>✓ Suave y sin ruido</text>
            <text x={14} y={46} fill={C.peligro} fontSize={13} fontWeight={700}>✗ Juego, raspa o se traba</text>
          </Detalle>
        </>
      );
    case 4:
      return (
        <Detalle x={40} y={20} w={360} h={130} titulo="Compara canales y largo">
          <rect x={20} y={14} width={320} height={16} rx={4} fill="#4a525a" stroke={C.peligro} strokeWidth={1.5} />
          {Array.from({ length: 6 }, (_, k) => <line key={k} x1={20} x2={340} y1={17 + k * 2} y2={17 + k * 2} stroke="#2a3035" strokeWidth={0.8} />)}
          <text x={28} y={26} fill={C.texto} fontSize={11} fontWeight={700}>VIEJA</text>
          <motion.rect x={20} y={50} width={320} height={16} rx={4} fill="#4a525a" stroke={C.ok} strokeWidth={1.5}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} />
          <motion.text x={28} y={62} fill={C.texto} fontSize={11} fontWeight={700} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>NUEVA</motion.text>
          <text x={20} y={90} fill={C.texto} fontSize={12}>Mismo número de canales (ej. 6PK) y mismo largo</text>
        </Detalle>
      );
    case 5:
      return <Etiqueta x={300} y={390} tx={440} ty={40} texto="Sigue la foto: estriada en dentadas" retraso={0.4} />;
    case 6:
      return (
        <>
          <LlaveDado x={470} y={300} largo={110} angulo={30} sentido="horario" />
          <Pulso x={180} y={150} r={30} color={C.ok} retraso={0.6} />
          <Etiqueta x={180} y={150} tx={40} ty={40} texto="Última: la polea lisa" color={C.ok} retraso={0.9} />
          <Etiqueta x={TENSOR.x} y={TENSOR.y} tx={520} ty={210} texto="Suelta el tensor despacio" retraso={1.4} />
        </>
      );
    case 7:
      return (
        <>
          <Etiqueta x={300} y={340} tx={60} ty={40} texto="Motor en marcha: sin chirrido ni vaivén" color={C.ok} />
          <Pulso x={TENSOR.x} y={TENSOR.y} r={28} color={C.ok} retraso={0.5} />
        </>
      );
    default:
      return null;
  }
}
